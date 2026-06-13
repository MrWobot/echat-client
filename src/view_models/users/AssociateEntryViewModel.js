import AssociateEntryType from '../../enums/AssociateEntryType';
import AssociateEntryBaseViewModel from './AssociateEntryBaseViewModel';
import PmsViewModel from '../echat/PmsViewModel';
import askIfUnfriendAndAct from './askIfUnfriendAndAct';
export default class AssociateEntryViewModel extends AssociateEntryBaseViewModel{
	constructor(params){
		super(params);
		this._associateEntryType= AssociateEntryType.MyAssociates;
		this._associateType = this._userProfileSummary.associateType;
		this.removeAssociate=this.removeAssociate.bind(this);
		this.requestAssociate=this.requestAssociate.bind(this);
		this.alterAssociation = this.alterAssociation.bind(this);
		this.downgradeAssociate=this.downgradeAssociate.bind(this);
		this.handleDowngrade = this.handleDowngrade.bind(this);
		this.pm = this.pm.bind(this);
	}
	alterAssociation(associateType){
		return this._api.alterAssociation({
			associateType, 
			otherUserId:this._userProfileSummary.userId
		}).then(this._returnTrue).catch(this._handleErrorReturnFalse);
	}
	downgradeAssociate(associationTypesToKeep){
		return this._api.downgradeAssociation({
			associationTypesToKeep, 
			otherUserId:this._userProfileSummary.userId
		}).then(this._returnTrue).catch(this._handleErrorReturnFalse);
	}
	requestAssociate(associateType){
		return this._api.requestAssociate({otherUserId:this._userProfileSummary.userId, associateType})
		.then(this._returnTrue).catch(this._handleErrorReturnFalse);
	}
	removeAssociate(){
		return askIfUnfriendAndAct(this._userProfileSummary, this._api).then((shouldDispose)=>{if(shouldDispose)this.dispose();});
	}
	handleDowngrade(associateTypesToKeep){
		this._associateType = associateTypesToKeep;
		this.hash = null;
	}
	pm(){
		PmsViewModel.instance.showPm({otherUserId:this.userId});
	}
}