import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import HashBuilder from '../../core/HashBuilder';
import eventEnable from '../../core/eventEnable';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import CurrentUserId from '../../authentication/CurrentUserId';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import NameHelper from '../../helpers/NameHelper';
import AssociateType from '../../enums/AssociateType';
import AssociateEntryType from '../../enums/AssociateEntryType';
import FlagToArray from '../../converters/FlagToArray';
import DateTimeHelper from '../../core/DateTimeHelper';
import AlterAssociateEntryViewModel from './AlterAssociateEntryViewModel';
export default class AssociateEntryBaseViewModel{
	constructor({api, associateRequest, userProfileSummary, loadUserProfile, remove}){
		this._api = api;
		this._associateRequest = associateRequest;
		this._userProfileSummary = userProfileSummary;
		this._loadUserProfile = loadUserProfile;
		this._remove = remove;
		HashBuilder(this);
		eventEnable(this);
		enableAcceptBindings(this);
		this.loadUserProfile=this.loadUserProfile.bind(this);
		this.alter=this.alter.bind(this);
		this.dispose=this.dispose.bind(this);
		this._handleErrorReturnFalse = this._handleErrorReturnFalse.bind(this);
		this._returnTrue = this._returnTrue.bind(this);
		exposeBinding(this, 'editing', ()=>this.editing);
		exposeBinding(this, 'initials', ()=>this.initials);
		exposeBinding(this, 'associateTypesString', ()=>this.associateTypesString);
	}
	get sentAtUTCMilliseconds(){
		return this._associateRequest.sentAtUTCMilliseconds;
	}
	get userId(){
		return this._userProfileSummary.userId;
	}
	get userProfileSummary(){
		return this._userProfileSummary;
	}
	loadUserProfile(){
		const userId = this._userProfileSummary.userId;
		if(isNullOrUndefined(userId)||userId===0)
			throw new Error(`Invalid userId: ${userId}`);
		this._loadUserProfile({userId});
	}
	get initials(){
		return NameHelper.toInitials(this._userProfileSummary);
	} 
	get editing(){
		return !isNullOrUndefined(this._alterAssociateEntry);
	}
	get username(){
		return this._userProfileSummary.username;
	}
	/*get fullName(){
		return NameHelper.toFullName(this._userProfileSummary);
	}*/
	get associateTypesString(){
		if(isNullOrUndefined(this._associateType))return '';
		return FlagToArray.to(this._associateType).map(AssociateType.getString).join(', ');
	}
	get associateType(){
		return this._associateType;
	}
	get associateTypeProfile(){
		return this._userProfileSummary.associateType;
	}/*
	get sentAtString(){
		if(isNullOrUndefined(this._associateRequest.sentAtUTCMilliseconds))
			return '';
		return DateTimeHelper.getTimeAgoAbbreviated(this._associateRequest.sentAtUTCMilliseconds);
	}*/
	alter(){
		AlterAssociateEntryViewModel.instance.show({
			associateEntry:this, 
			associateEntryType:this._associateEntryType
		});
	}
	/*
	acceptRequest(){
		this._api.acceptRequest({requestUniqueIdentifier:this._associateRequest.requestUniqueIdentifier, otherUserId:this._associateRequest.userId});
	}
	counterRequest(counterAssociateType){
		this._api.counterRequest({counterAssociateType, otherUserId:this._associateRequest.userId});
	}
	/*
	delete(){
		switch(this._associateEntryType){
			case AssociateEntryType.SentRequest:
				this._api.cancelSentRequest({otherUserId:this._associateRequest.userId});
				return;
			case AssociateEntryType.ReceivedRequest:
				this._api.rejectRequest({otherUserId:this._associateRequest.userId});
				return;
			case AssociateEntryType.MyAssociates:
				this._api.removeAssociate({otherUserId:this._userProfileSummary.userId});
				return;
			default:
				throw new Error('Not implemented for '+this._associateEntryType);
		}
	}*/
	dispose(){
		this._remove(this);
	}
	_handleErrorReturnFalse(err){
		console.error(err);
		return false;
	}
	_returnTrue(){
		return true;
	}
}