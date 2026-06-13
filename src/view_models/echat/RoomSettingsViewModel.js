import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UploadPictureViewModel from '../multimedia/UploadPictureViewModel';
import MultimediaToken from '../../multimedia/MultimediaToken';
import RoomVisibility from '../../enums/RoomVisibility';
import Handles from '../../core/Handles';
import UploadMultimediaFields from '../../enums/UploadMultimediaFields';
import AdministratorPrivilages from '../../enums/AdministratorPrivilages';
import AdministratorViewModel from './AdministratorViewModel';
import UserSelectionFieldViewModel from '../users/UserSelectionFieldViewModel';
import AddAdministratorViewModel from './AddAdministratorViewModel';
import Dialogs from '../../dialogs/Dialogs';
import DialogType from '../../enums/DialogType';
import AdministratorsFailedReason from '../../enums/AdministratorsFailedReason';
import FlagToArray from '../../converters/FlagToArray';
export default class RoomSettingsViewModel{
	constructor({api, info}){
		this._api = api;
		this._disposes = [];
		this._busyHandles = new Handles({onChange:()=>this.bindingsHandler.changed('busy', this.busy)});
		this.finishedEditingName = this.finishedEditingName.bind(this);
		this.finishedEditingVisibility = this.finishedEditingVisibility.bind(this);
		this.finishedEditingTags = this.finishedEditingTags.bind(this);
		this.dispose = this.dispose.bind(this);
		this.update = this.update.bind(this);
		this.uploadPicture = this.uploadPicture.bind(this);
		this._setAdministrators = this._setAdministrators.bind(this);
		this._loadAdministrators = this._loadAdministrators.bind(this);
		this._handleSetAdministrator = this._handleSetAdministrator.bind(this);
		this._handleRemoveAdministrator = this._handleRemoveAdministrator.bind(this);
		this._removeAdministrator = this._removeAdministrator.bind(this);
		this._handleRemoveFailure = this._handleRemoveFailure.bind(this);
		this._userSelectionField = new UserSelectionFieldViewModel({api, callbackSelectedChanged:(value)=>{
			this._addAdministratorSelectedUser = value;
			this.bindingsHandler.changed('addAdministratorSelectedUser', value);
		}});
		this.addAdministrator = ()=>{
			AddAdministratorViewModel.instance.show({
				api:this._api
			});
			/*
			this._api.setAdministrator({}).then(()=>{}).catch(err=>{
				
			});*/
		};
		this._disposes.push(api.addEventListener('setAdministrator', this._handleSetAdministrator));
		this._disposes.push(api.addEventListener('removeAdministrator', this._handleRemoveAdministrator));
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'name', ()=>this.name, (value)=>this.name = value);
		exposeBinding(this, 'busy', ()=>this.busy);
		exposeBinding(this, 'pictureMultimediaToken', ()=>this.pictureMultimediaToken,
			(value)=>this.pictureMultimediaToken = value);
		exposeBinding(this, 'visibility', ()=>this.visibility, (value)=>this.visibility = value);
		exposeBinding(this, 'visibilities', ()=>this.visibilities);
		exposeBinding(this, 'tags', ()=>this.tags, (value)=>this.tags = value);
		exposeMethod(this, 'finishedEditingName', this.finishedEditingName);
		exposeMethod(this, 'finishedEditingVisibility', this.finishedEditingVisibility);
		exposeMethod(this, 'finishedEditingTags', this.finishedEditingTags);
		exposeBinding(this, 'administrators', ()=>this.administrators);
		this.update(info);
		this._loadAdministrators();
			
	}
	get allPrivilages(){
		return AdministratorPrivilages.getTextValueObjs();
	}
	get administrators(){
		return this._administrators;
	}
	_setAdministrators(value){
		this._administrators = value;
		this.bindingsHandler.changed('administrators', this._administrators);
	}
	get busy(){
		return this._busyHandles.taken;
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get name(){
		return this._name;
	}
	set name(value){
		if(this._name===value)return;
		this._name = value;
		this.bindingsHandler.changed('name', value);
	}
	get visibility(){
		return this._visibility;
	}
	set visibility(value){
		if(this._visibility===value)return;
		this._visibility = value;
		this.bindingsHandler.changed('visibility', value);
	}
	get visibilities(){
		return RoomVisibility.getTextValueObjects();
	}
	set tags(value){
		this._tags = value;
		this.bindingsHandler.changed('tags', value);
	}
	get tags(){
		return this._tags;
	}
	get pictureMultimediaToken(){
		return this._pictureMultimediaToken;
	}
	set pictureMultimediaToken(value){
		this._pictureMultimediaToken = value;
		this.bindingsHandler.changed('pictureMultimediaToken', value);
	}
	uploadPicture(){
		console.log('uploadPicture.');
		console.log(new Error().stack);
		UploadPictureViewModel.instance.showNew({
			fields:UploadMultimediaFields.None, 
			aspectRatio:1,
			upload:({
				fileInfo,
				xRating,
				visibleTo,
				description
			})=>{
				return this._api.uploadChatRoomPicture({
					fileInfo
				});
			}, 
			callback:({error, userMultimediaItem})=>{				
			}
		});
	}
	update(info){
		if(!info)return;
		const {name, visibility, tags, mainPicture}=info;
		this.name = name;
		this.visibility = visibility;
		this.tags = tags;
		this.pictureMultimediaToken = mainPicture?MultimediaToken.fromString(mainPicture):null;
	}
	finishedEditingName(){
		this._updateOnServer({name:this.name});
	}
	finishedEditingTags(){
		this._updateOnServer({tags:this.tags});
	}
	finishedEditingVisibility(){
		this._updateOnServer({visibility:this.visibility});
	}
	_updateOnServer(params){
		const busyHandle = this._busyHandles.take();
		try{
			this._api.updateChatRoomInfo(params).then(()=>{
				busyHandle.dispose();
			}).catch(err=>{
				console.error(err);
				busyHandle.dispose();
			});
		}
		catch(err){
			console.error(err);
			busyHandle.dispose();
		}
	}
	_loadAdministrators(){
		this._api.getAdministrators({conversationId:this._conversationId})
		.then(({administrators})=>{
			this._setAdministrators(administrators?.map(a=>new AdministratorViewModel({
				...a, remove:this._removeAdministrator, busyHandles:this._busyHandles,
				api:this._api
			})));
		})
		.catch(console.error);
	}
	_handleSetAdministrator({userId, privilages}){
		if(this._administrators)
		{
			this._administrators.filter(a=>a.userId===userId).forEach(u=>{
				u.privilages = FlagToArray.to(privilages);
			});
		}
		else{
			this._administrators =[new AdministratorViewModel({userId, privilages,
				remove:this._removeAdministrator, busyHandles:this._busyHandles, api:this._api})];
		}
		this.bindingsHandler.changed('administrators', this._administrators);
	}
	_handleRemoveAdministrator({userId}){
		if(!this._administrators)return;
		const length = this._administrators.length;
		this._administrators = this._administrators.filter(a=>a.userId!==userId);
		if(this._administrators.length===length)return;
		this.bindingsHandler.changed('administrators', this._administrators);
	}
	_removeAdministrator({userId, allowRemoveOnlyFullAdmin}){
		const busyHandle = this._busyHandles.take();
		try{
			this._api.removeAdministrator({userId})
			.then(({failedReason})=>{
				const busyHandle2 = this._busyHandles.take();
				this._handleRemoveFailure(failedReason, allowRemoveOnlyFullAdmin?null:()=>
					this._removeAdministrator({userId, allowRemoveOnlyFullAdmin:true})
				);
				busyHandle.dispose();
			}).catch(err=>{
				console.error(err);
				busyHandle.dispose();
			});
		}
		catch(err){
			console.error(err);
			busyHandle.dispose();
		}
	}
	_handleRemoveFailure(failedReason, doAgain){
		if(!failedReason)return;
		if((failedReason===AdministratorsFailedReason.NoOtherAdmins)&&doAgain){
			Dialogs.show({
				options:[{text:'Yes', callback:doAgain},{text:'No'}], 
				message:'There are no other admins. Are you sure?',
				type:DialogType.Error
			});						
			return;
		}
		Dialogs.show({
			options:[{text:'OK'}], 
			message:AdministratorsFailedReason.getMessage(failedReason),
			type:DialogType.Error
		});
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.bindingsHandler?.dispose();
	}
}