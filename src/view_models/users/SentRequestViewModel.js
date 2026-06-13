import AssociateEntryType from '../../enums/AssociateEntryType';
import AssociateEntryBaseViewModel from './AssociateEntryBaseViewModel';
export default class SentRequestViewModel extends AssociateEntryBaseViewModel{
	constructor(params){
		super(params);
		this._associateEntryType= AssociateEntryType.SentRequest;
		this._associateType = this._associateRequest.associateType;
		this.cancelRequest=this.cancelRequest.bind(this);
		this.requestAssociate=this.requestAssociate.bind(this);
	}
	cancelRequest(){
		this._api.cancelSentRequest({otherUserId:this._associateRequest.userId})
		.then(this._returnTrue).catch(this._handleErrorReturnFalse);
	}
	requestAssociate(associateType){
		this._api.requestAssociate({otherUserId:this._associateRequest.userId, associateType})
		.then(this._returnTrue).catch(this._handleErrorReturnFalse);
	}
}