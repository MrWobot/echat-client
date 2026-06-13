import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import AssociateEntryType from '../../enums/AssociateEntryType';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import FlagToArray from '../../converters/FlagToArray';
import AssociateEntryViewModel from './AssociateEntryViewModel';
import AssociateType from '../../enums/AssociateType';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import UserSelectionFieldViewModel from './UserSelectionFieldViewModel';
import Dialogs from '../../dialogs/Dialogs';
export default class AddAssociatesByUsernameViewModel{
	constructor({api}){
		this._api = api;
		eventEnable(this);
		enableAcceptBindings(this);
		this.clickedSendUserInvite = this.clickedSendUserInvite.bind(this);
		this._dispatchAddAssociateEnterEmailOrPhoneNumber = this._dispatchAddAssociateEnterEmailOrPhoneNumber.bind(this);
		this._busyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('busy', value)});
		this._userSelectionField = new UserSelectionFieldViewModel({api, callbackSelectedChanged:()=>{
			this.bindingsHandler.changed('notFilledIn', this.notFilledIn);			
		}});
	//	exposeBinding(this, 'inviteEmail', ()=>this.inviteEmail, (value)=>this.inviteEmail=value);
//		exposeBinding(this, 'invitePhoneNumber', ()=>this.invitePhoneNumber, (value)=>this.invitePhoneNumber=value);
		exposeBinding(this, 'associateTypes', ()=>this.associateTypes);
		exposeBinding(this, 'selectedAssociateTypes', ()=>this.selectedAssociateTypes, (value)=>this.selectedAssociateTypes=value);
		exposeBinding(this, 'busy', ()=>this.busy);
		exposeBinding(this, 'notFilledIn', ()=>this.notFilledIn);
	}
	get userSelectionField(){
		return this._userSelectionField;
	}
	get selectedAssociateTypes(){
		return this._selectedAssociateTypes;
	}
	set selectedAssociateTypes(value){
		if(this._selectedAssociateTypes===value)return;
		this._selectedAssociateTypes = value;
		this.bindingsHandler.changed('_selectedAssociateTypes', value);
		this.bindingsHandler.changed('notFilledIn', this.notFilledIn);
	}
	get notFilledIn(){
		return isNullOrUndefined(this.userSelectionField.selected)
			||(isNullOrUndefined(this.selectedAssociateTypes)||this.selectedAssociateTypes<=0);
	}
	get busy(){
		return this._busyHandles.taken;
	}
	get inviteEmail(){
		return this._inviteEmail;
	}
	set inviteEmail(value){
		if(this._inviteEmail===value)return;
		this._inviteEmail = value;
		this.bindingsHandler.changed('inviteEmail', value);
	}
	get invitePhoneNumber(){
		return this._invitePhoneNumber;
	}
	set invitePhoneNumber(value){
		if(this._invitePhoneNumber===value)return;
		this._invitePhoneNumber = value;
		this.bindingsHandler.changed('invitePhoneNumber', value);
	}
	get associateTypes(){
		return AssociateType.textValueObjs;
	}
	clickedSendUserInvite(){
		if(isNullOrUndefined(this.userSelectionField.selected)){
			return;
		}
		const handle = this._busyHandles.take();
		this._api.requestAssociate({otherUserId:this.userSelectionField.selected.userId,
			associateType:FlagToArray.from(this.selectedAssociateTypes)}).then((res)=>{
			//this.dispatchEvent({type:'inviteResponse', success:res.success, failedReason:res.failedReason});
			handle.dispose();
			this.userSelectionField.clearSelected(null);
			Dialogs.show({
				options:[{text:'OK'}], 
				message:`Invite sent!`,
				//type:DialogType.Error
			});
		}).catch((err)=>{
			console.error(err);
			handle.dispose();
		});
	}/*
	clickedSendInvite(){
		const email = this.inviteEmail;
		const phoneNumber = this.invitePhoneNumber;
		const noEmail = isNullOrUndefined(email)||email==='';
		const noPhoneNumber = isNullOrUndefined(phoneNumber)||phoneNumber==='';
		if(noEmail&&noPhoneNumber){
			this._dispatchAddAssociateEnterEmailOrPhoneNumber();
			return;
		}
		const handle = this._busyHandles.take();
		this._api.inviteAssociate({email, phoneNumber, associateType:FlagToArray.from(this.selectedAssociateTypes)}).then((res)=>{
			this.dispatchEvent({type:'inviteResponse', success:res.success, failedReason:res.failedReason});
			handle.dispose();
		}).catch((err)=>{
			console.error(err);
			handle.dispose();
		});
	}*/
	_dispatchAddAssociateEnterEmailOrPhoneNumber(){
		this.dispatchEvent({type:'addAssociateEnterEmailOrPhoneNumber'});
	}
	dispose(){
		this._userSelectionField.dispose();
		this.bindingsHandler?.dispose();
	}
}