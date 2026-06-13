import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import FlagToArray from '../../converters/FlagToArray';
import exposeBinding from '../../mvvm/exposeBinding';
import arrayCompare from '../../core/arrayCompare';
import AdministratorPrivilages from '../../enums/AdministratorPrivilages';
import Dialogs from '../../dialogs/Dialogs';
import DialogType from '../../enums/DialogType';
import AdministratorsFailedReason from '../../enums/AdministratorsFailedReason';
export default class AdministratorViewModel{
	constructor({api, userId, privilages, remove, busyHandles}){
		this._api = api;
		this.hash = userId;
		this._userId = userId;
		this._remove = remove;
		this._busyHandles = busyHandles;
		this._userProfileSummary = UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(userId);
		this._privilages = FlagToArray.to(privilages);
		this.remove = this.remove.bind(this);
		this.update = this.update.bind(this);
		this.dispose = this.dispose.bind(this);
		exposeBinding(this, 'allPrivilages', ()=>this.allPrivilages);
		exposeBinding(this, 'privilages', ()=>this.privilages, (value)=>this.privilages = value);
		exposeBinding(this, 'username', ()=>this.username);
		exposeBinding(this, 'picture', ()=>this.picture);
		this._userProfileSummary.whenLoaded().then(()=>{
			this.bindingsHandler.changed('username', this.username);
			this.bindingsHandler.changed('picture', this.picture);
		}).catch(console.error);
	}
	get userId(){
		return this._userId;
	}
	get userProfileSummary(){
		return this._userProfileSummary;
	}
	get picture(){
		return this._userProfileSummary.mainPicture;
	}
	get allPrivilages(){
		return AdministratorPrivilages.getTextValueObjs();		
	}
	get privilages(){
		return this._privilages;
	}
	set privilages(value){
		if(arrayCompare(this._privilages, value))return;
		const oldPrivilages = this.privilages;
		const setBackToOld = ()=>{
			this._privilages = oldPrivilages;
			this.bindingsHandler.changed('privilages', this._privilages);
		};
		this._privilages = value;
		this.bindingsHandler.changed('privilages', value);
		if((oldPrivilages.indexOf(AdministratorPrivilages.EditAdministrators)>0)
		&&(value.indexOf(AdministratorPrivilages.EditAdministrators))<0){
			Dialogs.show({
				options:[{text:'Yes', callback:()=>{
					this._setPrivilagesOnServer(setBackToOld, value);
				}}, {text:'No', callback:setBackToOld}], 
				message:'Are you sure you wish to give up your ability to edit administrators?',
				type:DialogType.Error
			});			
		}
		else{
			this._setPrivilagesOnServer(setBackToOld, value);
		}
	}
	remove(){
		this._remove(this);
	}
	update({privilages}){
		this._setPrivilages(FlagToArray.to(privilages));
	}
	dispose(){
		this.bindingsHandler?.dispose();
		this._userProfileSummary?.dispose();
	}
	_setPrivilagesOnServer(setBackToOld, newPrivilages){
		const busyHandle = this._busyHandles.take();
		try{
			this._api.setAdministrator({userId:this._userId, privilages:FlagToArray.from(newPrivilages)})
			.then(({failedReason})=>{
				if(failedReason){
					Dialogs.show({
						options:[{text:'OK'}], 
						message:AdministratorsFailedReason.getMessage(failedReason),
						type:DialogType.Error
					});
					setBackToOld();
				}
				busyHandle.dispose();
			}).catch((err)=>{
				console.error(err);
				setBackToOld();
				busyHandle.dispose();
			});
		}
		catch(err){
			console.error(err);
			busyHandle.dispose();
		}
	}
}