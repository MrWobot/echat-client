import isNullOrUndefined from '../../core/isNullOrUndefined';
import AssociateEntryType from '../../enums/AssociateEntryType';
import AssociateEntryBaseViewModel from './AssociateEntryBaseViewModel';
export default class ReceivedRequestViewModel extends AssociateEntryBaseViewModel{
	constructor(params){
		super(params);
		this._associateEntryType= AssociateEntryType.ReceivedRequest;
		this._associateType = this._associateRequest.associateType;
		this.acceptRequest=this.acceptRequest.bind(this);
		this.counterRequest=this.counterRequest.bind(this);
		this.rejectRequest=this.rejectRequest.bind(this);
	}
	acceptRequest(){
		this._api.acceptRequest({requestUniqueIdentifier:this._associateRequest.requestUniqueIdentifier, otherUserId:this._associateRequest.userId})
		.then(this._returnTrue).catch(this._handleErrorReturnFalse);
	}
	counterRequest(counterAssociateType){
		this._api.counterRequest({counterAssociateType, otherUserId:this._associateRequest.userId})
		.then(this._returnTrue).catch(this._handleErrorReturnFalse);
	}
	rejectRequest(){
		this._api.rejectRequest({otherUserId:this._associateRequest.userId})
		.then(this._returnTrue).catch(this._handleErrorReturnFalse);
	}
}