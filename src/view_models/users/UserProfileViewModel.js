import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import ExposedBindingsUsingMap from '../../mvvm/ExposedBindingsUsingMap';
import Handles from '../../core/Handles';
import LoopBreak from '../../core/LoopBreak';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import Title from '../../enums/Title';
import eventEnable from '../../core/eventEnable';
import EmailHelper from '../../helpers/EmailHelper';
import PhoneHelper from '../../helpers/PhoneHelper';
import NameHelper from '../../helpers/NameHelper';
import FlagToArray from '../../converters/FlagToArray';
import Gender from '../../enums/Gender';
import VisibleTo from '../../enums/VisibleTo';
import UserProfileShowing from '../../enums/UserProfileShowing';
import MultimediaType from '../../enums/MultimediaType';
import UserMultimediaItemViewModel from '../multimedia/UserMultimediaItemViewModel';
import UploadPictureViewModel from '../multimedia/UploadPictureViewModel';
import UserProfilePictureViewModel from '../users/UserProfilePictureViewModel';
import UserMultimediaItemViewModelsManager from '../../multimedia/UserMultimediaItemViewModelsManager';
import LayoutOptions from '../../enums/LayoutOptions';
const visibleTos = VisibleTo.getTextValueObjects();
export default class UserProfileViewModel{
	constructor({isMine, isEditing, profileUserId, api}){
		this._api = api;
		eventEnable(this);
		enableAcceptBindings(this);
		this._isMine = isMine;
		isEditing = isMine;
		this._isEditing = isEditing;
		this._profileUserId = profileUserId;
		this._busyHandles = new Handles({onChange:()=>this.bindingsHandler.changed('busy', this.busy)});
		this._loopBreakMiddleNames = new LoopBreak();
		this._setMiddleNamesSingleString = this._setMiddleNamesSingleString.bind(this);
		this.finishedEditing = this.finishedEditing.bind(this);
		this.addProfilePicture = this.addProfilePicture.bind(this);
		this.load = this.load.bind(this);
		this._uploadedUserProfilePicture = this._uploadedUserProfilePicture.bind(this);
		this._uploadedProfilePicture = this._uploadedProfilePicture.bind(this);
		this._addProfilePicture = this._addProfilePicture.bind(this);
		this._updateFromServer = this._updateFromServer.bind(this);
		this._handleNewUserMultimediaItem = this._handleNewUserMultimediaItem.bind(this);
		this._setPictures = this._setPictures.bind(this);
		this._update = this._update.bind(this);
		this._updateName = this._updateName.bind(this);
		this._updateContactEmailValid = this._updateContactEmailValid.bind(this);
		this._updateWorkEmailValid = this._updateWorkEmailValid.bind(this);
		this._updateMobilePhoneNumberValid = this._updateMobilePhoneNumberValid.bind(this);
		this._updateWorkPhoneNumberValid = this._updateWorkPhoneNumberValid.bind(this);
		this._processFailedReason = this._processFailedReason.bind(this);
		this.hide = this.hide.bind(this);
		this.show = this.show.bind(this);
		this._dipatchShowing = this._dipatchShowing.bind(this);
		this._removeProfilePicture = this._removeProfilePicture.bind(this);
		this.dispose = this.dispose.bind(this);
		this._showing = UserProfileShowing.Info;
		let properties = [
			{name:'username', onChanges:[]},
			{name:'firstName', onChanges:[this._updateName]},
			{name:'surname', onChanges:[this._updateName]},
			{name:'title', onChanges:[this._updateName]},
			{name:'middleNames', onChanges:[this._updateName,
				(value)=>{
					if(this._loopBreakMiddleNames.trigger())return;
					this._setMiddleNamesSingleString(isNullOrUndefined(value)?'':value.join(' '));
				}]
			}
		];
		
		if(isMine){
			const propertiesVisibleTo = [
				{name:'usernameVisibleTo', converter:FlagToArray},
				{name:'titleVisibleTo', converter:FlagToArray},
				{name:'firstNameVisibleTo', converter:FlagToArray},
				{name:'middleNamesVisibleTo', converter:FlagToArray},
				{name:'surnameVisibleTo', converter:FlagToArray},
				{name:'aboutYouVisibleTo', converter:FlagToArray},//todo dont need all these properties if viewing another users profile
				{name:'birthdayVisibleTo', converter:FlagToArray}, 
				{name:'contactEmailVisibleTo', converter:FlagToArray},
				{name:'genderVisibleTo', converter:FlagToArray},
				{name:'locationVisibleTo', converter:FlagToArray},
				{name:'mobilePhoneNumberVisibleTo', converter:FlagToArray},
				{name:'workEmailVisibleTo', converter:FlagToArray},
				{name:'workPhoneNumberVisibleTo', converter:FlagToArray}
			];
			properties = properties.concat(propertiesVisibleTo);
		}
		const propertiesControlledVisibility_Location =[
			{name:'location'}
		];
		const propertiesControlledVisibility_About = [
			{name:'aboutYou'}
		];
		const propertiesControlledVisibility_Basics =[
			{name:'birthday'},
			{name:'gender', onChanges:[(value)=>
				this.bindingsHandler.changed('genderString', this.genderString)
			]}
		];
		const propertiesControlledVisibility_Contact=[
			{name:'contactEmail', onChanges:isMine?[this._updateContactEmailValid]:null},
			{name:'mobilePhoneNumber', onChanges:isMine?[this._updateMobilePhoneNumberValid]:null},
			{name:'workEmail', onChanges:isMine?[this._updateWorkEmailValid]:null},
			{name:'workPhoneNumber', onChanges:isMine?[this._updateWorkPhoneNumberValid]:null}
		];
		const propertiesControlledVisibility = propertiesControlledVisibility_About
			.concat(propertiesControlledVisibility_Basics)
			.concat(propertiesControlledVisibility_Location)
			.concat(propertiesControlledVisibility_Contact);
		properties = properties.concat(propertiesControlledVisibility);
		if(isMine){
			this._exposedValidBindingsUsingMap = new ExposedBindingsUsingMap({
				self:this, 
				properties:[
					{name:'contactEmailValid'},
					{name:'mobilePhoneNumberValid'},
					{name:'workEmailValid'},
					{name:'workPhoneNumberValid'}
				]
			});
		}
		else{
			UserProfileViewModel._setupVisibleProperties(this, propertiesControlledVisibility_About, 'aboutVisible');
			UserProfileViewModel._setupVisibleProperties(this, propertiesControlledVisibility_Location, 'locationCategoryVisible');
			UserProfileViewModel._setupVisibleProperties(this, propertiesControlledVisibility_Basics, 'basicsVisible');
			UserProfileViewModel._setupVisibleProperties(this, propertiesControlledVisibility_Contact, 'contactVisible');
		}
		this._exposedBindingsUsingMap = new ExposedBindingsUsingMap({
			self:this, 
			properties
		});
		window._exposedBindingsUsingMap = this._exposedBindingsUsingMap;
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'name', ()=>this.name);
		exposeBinding(this, 'genders', ()=>this.genders);
		exposeBinding(this, 'visibleTos', ()=>this.visibleTos);
		exposeBinding(this, 'titles', ()=>this.titles);
		exposeBinding(this, 'genderString', ()=>this.genderString);
		exposeBinding(this, 'showing', ()=>this.showing, (value)=>this.showing = value);
		exposeBinding(this, 'pictures', ()=>this.pictures);
		exposeBinding(this, 'busy', ()=>this.busy);
		
		if(isMine){
			this._updateContactEmailValid();
			this._updateWorkEmailValid();
			this._updateMobilePhoneNumberValid();
			this._updateWorkPhoneNumberValid();
		}
		exposeBinding(this, 'middleNamesSingleString', ()=>this.middleNamesSingleString, (value)=>this.middleNamesSingleString = value);
		this._diaposeNewMultimediaItemListener = UserMultimediaItemViewModelsManager.instance.listenForNew(profileUserId, this._handleNewUserMultimediaItem);
		this._layout = LayoutOptions.Grid;
		exposeBinding(this, 'layout', ()=>this.layout, (value)=>this.layout = value);
		exposeBinding(this, 'hasPictures', ()=>this.hasPictures);
	}
	get layout(){
		return this._layout;
	}
	set layout(value){
		if(this._layout===value)return;
		this._layout = value;
		this.bindingsHandler.changed('layout', value);
	}
	get userId(){
		return this._profileUserId;
	}
	get busy(){
		return this._busyHandles.taken;
	}
	get showing(){
		return this._showing;
	}
	set showing(value){
		if(this._showing ===value)return;
		this._showing = value;
		this.bindingsHandler.changed('showing', value);
	}
	get pictures(){
		return this._pictures;
	}
	get hasPictures(){
		return !isNullOrUndefined(this._pictures)&&this._pictures.length>0;
	}
	get location(){
		return this._exposedBindingsUsingMap.getValue('location');
	}
	_setPictures(value){
		this._pictures = value;
		this.bindingsHandler.changed('pictures', value);
		this.bindingsHandler.changed('hasPictures', this.hasPictures);
	}
	set middleNamesSingleString(value){
		if(this._loopBreakMiddleNames.trigger())return;
		this._setMiddleNamesSingleString(value);
	}
	_setMiddleNamesSingleString(value){
		if(this._middleNamesSingleString===value)return;
		this._middleNamesSingleString = value;
		const middleNames = isNullOrUndefined(value)||value===''?null:(value.split(/,| /).filter(middleName=>middleName.length>0));
		this._exposedBindingsUsingMap.setValue('middleNames', middleNames);
		this.bindingsHandler.changed('middleNamesSingleString', value);
	}
	get middleNamesSingleString(){
		if(isNullOrUndefined(this._middleNamesSingleString))return '';
		return this._middleNamesSingleString ;
	}
	_getValue(name){
		return this._exposedBindingsUsingMap.getValue(name);
	}
	get genders(){
		return Gender.getValues().map(gender=>{return {value:gender, text:Gender.getString(gender)};});
	}
	get genderString(){
		return Gender.getString(this._getValue('gender'));
	}
	get isMine(){
		return this._isMine;
	}
	get username(){
		return this._getValue('username');
	}
	get titleString(){
		return Title.getString(this._exposedBindingsUsingMap.getValue('title'));
	}
	get titles(){
		return Title.getValues().map(t=>{return {value:t, text:Title.getString(t)};});
	}
	get firstName(){
		return this._getValue('firstName');
	}
	get surname(){
		return this._getValue('surname');
	}
	get name(){
		const {titleString, firstName, surname}=this;
		return NameHelper.toFullName({titleString, firstName, middleNames:this._getValue('middleNames'), surname});
	}
	_updateName(){
		this.bindingsHandler.changed('name', this.name);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get visibleTos(){
		return visibleTos;
	}
	addProfilePicture(){
		UploadPictureViewModel.instance.showNew({
			callback:this._uploadedUserProfilePicture, 
			upload:this._api.uploadProfilePicture,
			hasSetAsMain:true,
			aspectRatio:1
		});
	}
	_uploadedProfilePicture(res){
		const {error, userMultimediaItem}=res;
		if(error){
			console.error(error);
			return;
		}
		this._addProfilePicture(userMultimediaItem);
	}
	_addProfilePicture(userMultimediaItem){
		let pictures = this.pictures;
		if(isNullOrUndefined(pictures))
			pictures =[];
		pictures.splice(0, 0, new UserProfilePictureViewModel({
			api:this._api,
			userMultimediaItem:UserMultimediaItemViewModelsManager.instance.create(userMultimediaItem),
			remove:this._removeProfilePicture
		}));
		this._setPictures(pictures);
	}
	_removeProfilePicture(model){
		const pictures = this._pictures;
		if(!pictures)return;
		const index = pictures.indexOf(model);
		if(index<0)return;
		pictures.splice(index, 1);
		this._setPictures(pictures);
	}
	_uploadedUserProfilePicture(){
		
	}
	finishedEditing(){
		const propertiesThatChanged = this._exposedBindingsUsingMap.getChanged();
		const validPropertiesThatChanged = propertiesThatChanged.filter(p=>{
			const validProperty = this._exposedValidBindingsUsingMap.getProperty(`${p.name}Valid`);
			if(!validProperty)return true;
			return validProperty.value;
		});
		if(validPropertiesThatChanged.length<1)return;
		const obj = {};
		validPropertiesThatChanged.forEach(p=>{
			obj[p.name]=p.converter?p.converter.from(p.value):p.value;
		});
		const handle = this._busyHandles.take();
		this._api.modifyUserProfile(obj).then(()=>{
			this._exposedBindingsUsingMap.clearChanged();
			handle.dispose();
		}).catch(err=>{
			console.error(err);
			handle.dispose();
		});
	}
	hide(){
		this.visible = false;
	}
	show(){
		this.visible = true;
		this._updateFromServer();
		this._dipatchShowing();
	}
	load(){
		if(this._loaded) return Promise.resolve(this);
		return this._updateFromServer();
	}
	_updateFromServer(){
		return new Promise((resolve, reject)=>{
			const busyHandle = this._busyHandles.take();
			if(this._isMine){
				this._api.getMyUserProfile()
				.then(userProfile=>{
					this._loaded = true;
					this._update(userProfile);
					busyHandle.dispose();
					resolve(this);
				}).catch(err=>{
					console.error(err);
					busyHandle.dispose();
					reject(this);
				});
				return;
			}
			this._api.getUserProfile({profileUserId:this._profileUserId})
			.then(userProfileForMeToSeeOnAnotherUser=>{
				this._loaded = true;
				if(!this._processFailedReason(userProfileForMeToSeeOnAnotherUser.failedReason))
					this._update(userProfileForMeToSeeOnAnotherUser.userProfile);
				busyHandle.dispose();
				resolve(this);
			}).catch(err=>{
				console.error(err);
				busyHandle.dispose();
				reject(this);
			});
		});
	}
	_processFailedReason(failedReason){
		if(isNullOrUndefined(failedReason)||failedReason<=0)return false;
		
		
		return true;
	}
	_update(userProfile){
		try{
			this._updating = true;
			Object.keys(userProfile).forEach((key)=>{
				let value = userProfile[key];
				if(typeof(value)==='function')return;
				const converter = this._exposedBindingsUsingMap.getProperty(key)?.converter;
				if(converter)value = converter.to(value);
				this._exposedBindingsUsingMap.setValue(key, value, true/*asStartValue*/);
			});
			this._updatePictures(userProfile.pictures);
		}
		finally{
			this._updating = false;
		}
	}
	_updatePictures(value){
		const mapMultimediaTokenToPicture = new Map();
		let pictures = this.pictures;
		if(!isNullOrUndefined(pictures)){
			pictures.forEach(userProfilePictureViewModel=>mapMultimediaTokenToPicture
			.set(userProfilePictureViewModel.multimediaToken, userProfilePictureViewModel));
		}
		pictures =[];
		value?.forEach(multimediaItem=>{
			let userProfilePictureViewModel = mapMultimediaTokenToPicture.get(multimediaItem.multimediaToken);
			if(isNullOrUndefined(userProfilePictureViewModel)){
				userProfilePictureViewModel = new UserProfilePictureViewModel({
					userMultimediaItem:UserMultimediaItemViewModelsManager.instance.create(multimediaItem),
					api:this._api,
					remove:this._removeProfilePicture
				});
			}	
			else{
				userProfilePictureViewModel.update(multimediaItem);
				mapMultimediaTokenToPicture.delete(multimediaItem.multimediaToken);
			}
			pictures.push(userProfilePictureViewModel);
		});
		const picturesToRemove = Array.from(mapMultimediaTokenToPicture.values());
		picturesToRemove.forEach(p=>p.dispose());
		this._setPictures(pictures);
	}
	_updateContactEmailValid(){
		this._exposedValidBindingsUsingMap.setValue('contactEmailValid', EmailHelper.valid(this._getValue('contactEmail')));
	}
	_updateWorkEmailValid(){
		this._exposedValidBindingsUsingMap.setValue('workEmailValid', EmailHelper.valid(this._getValue('workEmail')));
	}
	_updateMobilePhoneNumberValid(){
		this._exposedValidBindingsUsingMap.setValue('mobilePhoneNumberValid', PhoneHelper.valid(this._getValue('mobilePhoneNumber')));
	}
	_updateWorkPhoneNumberValid(){
		this._exposedValidBindingsUsingMap.setValue('workPhoneNumberValid', PhoneHelper.valid(this._getValue('workPhoneNumber')));
	}
	_dipatchShowing(){
		this.dispatchEvent({type:'showing'});
	}
	static _setupVisibleProperties(self, propertiesControlledVisibility, groupPropertyName){
		//Little bit of madness ;)
		const indexedVisibles =[];
		let i=0;
		var groupVisible = true;
		exposeBinding(self, groupPropertyName, ()=>groupVisible);
		propertiesControlledVisibility.forEach(property=>{
			const index=i++;
			const propertyName = property.name+'Visible';
			var visible = false;
			exposeBinding(self, propertyName, ()=>visible);
			if(isNullOrUndefined(property.onChanges))
				property.onChanges=[];
			property.onChanges.push((value)=>{
				visible = (!isNullOrUndefined(value))&&(value!=='');
				indexedVisibles[index]=visible;
				self.bindingsHandler.changed(propertyName, visible);
				let  newGroupVisible = false;
				for(var i=0; i< indexedVisibles.length; i++)
				{
					if(!indexedVisibles[i])continue;
					newGroupVisible = true;
					break;
				}
				if(newGroupVisible===groupVisible)return;
				groupVisible = newGroupVisible;
				self.bindingsHandler.changed(groupPropertyName, groupVisible);
			});
		});
	}
	_handleNewUserMultimediaItem(multimediaType, raw, create){
		switch(multimediaType){
			case MultimediaType.ProfilePicture:
				this._addProfilePicture(raw);
				break;
		}
	}
	dispose(){
		if(this._diaposeNewMultimediaItemListener)
			this._diaposeNewMultimediaItemListener();
		this.bindingsHandler.dispose();
	}
}