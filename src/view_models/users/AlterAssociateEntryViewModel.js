import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import NameHelper from '../../helpers/NameHelper';
import AssociateType from '../../enums/AssociateType';
import AssociateEntryType from '../../enums/AssociateEntryType';
import AssociatesOperation from '../../enums/AssociatesOperation';
import FlagToArray from '../../converters/FlagToArray';
let instance = null, params = null;
export default class AlterAssociateEntryViewModel{
	static initialize(paramsIn){
		if(!isNullOrUndefined(params)){
			throw new Error('Already initialized');
		}
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(params)){
			throw new Error('Not initialized');
		}
		if(isNullOrUndefined(instance)){
			instance = new AlterAssociateEntryViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	constructor({api}){
		this._api = api;
		this._removedAssociateTypes = [];
		this._addedAssociateTypes = [];
		this.goAhead= this.goAhead.bind(this);
		this.dispose= this.dispose.bind(this);
		this.showNew = this.showNew.bind(this);
		this._setAssociateEntryType = this._setAssociateEntryType.bind(this);
		this._hideIfTrue = this._hideIfTrue.bind(this);
		exposeBinding(this, 'goAheadText', ()=>this.goAheadText);
		exposeBinding(this, 'isNotModification', ()=>this.isNotModification);
		exposeBinding(this, 'associateTypes', ()=>this.associateTypes);
		exposeBinding(this, 'associateEntryType', ()=>this.associateEntryType);
		exposeBinding(this, 'newAssociateTypesString', ()=>this.newAssociateTypesString);
		exposeBinding(this, 'newAssociateTypes', ()=>this.newAssociateTypes, (value)=>this.newAssociateTypes= value);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
	}
	showNew({userId}){
		this._userIdToRequest = userId;
		this._associateEntry = null;
		this._setAssociateEntryType(AssociateEntryType.AddAssociate);
		this._existingAssociateTypes = [];
		if(isNullOrUndefined(this.newAssociateTypes)||this.newAssociateTypes.length<1)
			this.newAssociateTypes = [AssociateType.Friend];
		this.visible = true;
	}
	show({associateEntry, associateEntryType,
			}){
		this._associateEntry = associateEntry;
		this._setAssociateEntryType(associateEntryType);
		this._existingAssociateTypes = FlagToArray.to(associateEntry.associateType);
		this.newAssociateTypes = FlagToArray.to(associateEntry.associateType);
		this.visible = true;
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible === value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get associateEntryType(){
		return this._associateEntryType;
	}
	_setAssociateEntryType(value){
		if(this._associateEntryType===value)return;
		this._associateEntryType = value;
		this.bindingsHandler.changed('associateEntryType', value);
	}
	get associatesOperation(){
		switch(this._associateEntryType){
			case AssociateEntryType.ReceivedRequest:
				if(this.newAssociateTypes.length<1)
					return AssociatesOperation.Reject;
				return AssociatesOperation.Counter;
			
			case AssociateEntryType.SentRequest:
				if(this.newAssociateTypes.length<1)
					return AssociatesOperation.Cancel;
				return AssociatesOperation.Request;
				
			case AssociateEntryType.MyAssociates:
				if(this.newAssociateTypes.length<1)
					return AssociatesOperation.Remove;
				if(this._addedAssociateTypes.length>0){
					if(this._removedAssociateTypes.length>0){
						return AssociatesOperation.Alter;
					}
					return AssociatesOperation.Request;
				}
				if(this._removedAssociateTypes.length>0){
					return AssociatesOperation.Downgrade;
				}
				return AssociatesOperation.Alter;
			default:
				return null;
		}
	}
	get goAheadText(){
		return AssociatesOperation.getText(this.associatesOperation);
	}
	get isNotModification(){
		return !(this._addedAssociateTypes.length>0||this._removedAssociateTypes.length>0);
	}
	get associateTypes(){
		return AssociateType.textValueObjs;
	}
	get newAssociateTypesString(){
		if(isNullOrUndefined(this.newAssociateTypes))return '';
		return FlagToArray.to(this.newAssociateTypes).map(AssociateType.getString).join(', ');
	}
	get newAssociateTypes(){
		return this._newAssociateTypes;
	}
	set newAssociateTypes(value){
		if(this._newAssociateTypes===value)return;
		this._newAssociateTypes = value;
		this._updateAddedRemovedAssociateTypes();
		this.bindingsHandler.changed('newAssociateTypes', value);
		this.bindingsHandler.changed('newAssociateTypesString', this.newAssociateTypesString);
		this.bindingsHandler.changed('isNotModification', this.isNotModification);
		this.bindingsHandler.changed('goAheadText', this.goAheadText);
	}
	goAhead(){
		if(isNullOrUndefined(this._associateEntry)){
			this._api.requestAssociate({
				otherUserId:this._userIdToRequest, 
				associateType:FlagToArray.from(this.newAssociateTypes)
			}).then(()=>{
				this.visible = false;
			}).catch(console.error);
			return;
		}
		try{
			switch(this.associatesOperation){
				case AssociatesOperation.Reject://[/]
					this._associateEntry.acceptRequest().then(this._hideIfTrue);
					break;
				case AssociatesOperation.Counter://[/]
					this._associateEntry.counterRequest(FlagToArray.from(this.newAssociateTypes))
					.then(this._hideIfTrue);
					break;
				case AssociatesOperation.Cancel://[//]
					this._associateEntry.cancelRequest().then(this._hideIfTrue);
					break;
				case AssociatesOperation.Request:
					this._associateEntry.requestAssociate(FlagToArray.from(this.newAssociateTypes))
					.then(this._hideIfTrue);
					break;
				case AssociatesOperation.Remove:
					this._associateEntry.removeAssociate().then(this._hideIfTrue);
					break;
				case AssociatesOperation.Alter:
					this._associateEntry.alterAssociation(FlagToArray.from(this.newAssociateTypes)).then(this._hideIfTrue);
					break;
				case AssociatesOperation.Downgrade:
					this._associateEntry.downgradeAssociate(FlagToArray.from(this.newAssociateTypes))
					.then(this._hideIfTrue);
					break;
				default:
					throw new Error('Not implemented');
			}
		}
		catch(err){
			console.error(err);
			console.error(`Could not call ${this.associatesOperation} method`);
		}
	}
	_updateAddedRemovedAssociateTypes(){
		let existingAssociateTypes = this._existingAssociateTypes;
		if(isNullOrUndefined(existingAssociateTypes))
			existingAssociateTypes = [];
		let newAssociateTypes = this.newAssociateTypes;
		if(isNullOrUndefined(newAssociateTypes))newAssociateTypes=[];
		this._removedAssociateTypes = existingAssociateTypes.filter(e=>newAssociateTypes.indexOf(e)<0);
		this._addedAssociateTypes = newAssociateTypes.filter(n=>existingAssociateTypes.indexOf(n)<0);
		
	}
	_hideIfTrue(value){
		if(value)
			this.visible = false;
	}
	dispose(){
		this.bindingsHandler.dispose();
	}
}
exposeBinding(AlterAssociateEntryViewModel, 'instance', ()=>instance);