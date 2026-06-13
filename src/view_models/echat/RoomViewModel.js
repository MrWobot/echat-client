import exposeBinding from '../../mvvm/exposeBinding';
import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import RoomConversationViewModel from './RoomConversationViewModel';
import MainMenuViewModel from './MainMenuViewModel';
import RoomUsersViewModel from './RoomUsersViewModel';
import EChatRoomAPI from '../../api/EChatRoomAPI';
import MultimediaType from '../../enums/MultimediaType';
import JoinFailedReason from '../../enums/JoinFailedReason';
import FailedEnterRoomReason from '../../enums/FailedEnterRoomReason';
import MultimediaToken from '../../multimedia/MultimediaToken';
import MultimediaItemStatus from '../../multimedia/MultimediaItemStatus';
import UserRoomsManager from '../../rooms/UserRoomsManager';
import RoomSettingsViewModel from './RoomSettingsViewModel';
import Dialogs from '../../dialogs/Dialogs';
import DialogType from '../../enums/DialogType';
import RoomVisibility from '../../enums/RoomVisibility';
export default class RoomViewModel{
	constructor({conversationId, destroy}){
		enableAcceptBindings(this);
		eventEnable(this);
		this._conversationId = conversationId;
		this._destroy = destroy;
		this._visible = false;
		const disposes = (this._disposes = []);
		this.dispose = this.dispose.bind(this);
		this._handleEnteredRoom= this._handleEnteredRoom.bind(this);
		this._handleUpdateToChatRoomInfo = this._handleUpdateToChatRoomInfo.bind(this);
		this._setInfo= this._setInfo.bind(this);
		this._setPinned = this._setPinned.bind(this);
		this.showSettings = this.showSettings.bind(this);
		this._setPicture = this._setPicture.bind(this);
		this._handleFailedEnterRoom= this._handleFailedEnterRoom.bind(this);
		this.destroy= this.destroy.bind(this);
		this.whenEntered = this.whenEntered.bind(this);
		this._retryJoin = this._retryJoin.bind(this);
		this._dispatchWhenEnteredRooms = this._dispatchWhenEnteredRooms.bind(this);
		this._eChatRoomAPI = new EChatRoomAPI({conversationId});
		this._conversation = new RoomConversationViewModel({api:this._eChatRoomAPI});
		this.goToMessage = this.goToMessage.bind(this);
		[
			this._eChatRoomAPI.addEventListener('enteredRoom', this._handleEnteredRoom),
			this._eChatRoomAPI.addEventListener('updateToChatRoomInfo', this._handleUpdateToChatRoomInfo)
		].forEach(d=>disposes.push(d));
		this._users = new RoomUsersViewModel({api:this._eChatRoomAPI, conversationId});
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'pinned', ()=>this.pinned, (value)=>this.pinned = value);
		exposeBinding(this, 'info', ()=>this.info);
		exposeBinding(this, 'picture', ()=>this.picture);
		UserRoomsManager.instance.getPinned(conversationId)
			.then(this._setPinned)
			.catch(console.error);
		UserRoomsManager.instance.addEventListener('pinnedChanged', ({conversationId, pinned})=>{
			if(conversationId!==this.conversationId)return;
			this._setPinned(pinned);
		});
		this._eChatRoomAPI.addEventListener('failedEnterRoom', this._handleFailedEnterRoom);
	}
	get hash(){
		return String(this._conversationId);
	}
	get info(){
		return this._info;
	}
	get name(){
		return this._info?.name;
	}
	get settings(){
		if(!this._settings){
			this._settings = new RoomSettingsViewModel({hide:this.hideSettings, api:this._eChatRoomAPI, info:this.info});
			this.dispatchEvent({type:'createSettings'});
		}
		return this._settings;
	}
	_setInfo(value){
		if(this._info===value)return;
		this._info = value;
		this.bindingsHandler.changed('info', value);
	}
	get picture(){
		return this._picture;
	}
	_setPicture(value){
		this._picture = value;
		this.bindingsHandler.changed('picture', value);
	}
	get conversationId(){
		return this._conversationId;
	}/*
	get menu(){
		return this._menu;
	}*/
	get pinned(){
		return this._pinned;
	}
	set pinned(value){
		if(this._pinned===value)return;
		UserRoomsManager.instance.setPinned(this._conversationId, value);
		this._setPinned(value);
	}
	_setPinned(value){
		if(this._pinned===value)return;
		this._pinned = value;
		this.bindingsHandler.changed('pinned', value);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
		if(value){
			this._conversation.shown();
		}
	}
	get users(){
		return this._users;
	}
	get conversation(){
		return this._conversation;
	}
	showSettings(){
		this.settings.visible = true;
	}
	destroy(){
		this._destroy(this);
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this._settings?.dispose();
		this._eChatRoomAPI.dispose();
		this._conversation.dispose();
		this._users.dispose();
		this.bindingsHandler?.dispose();
	}
	goToMessage(messageId){
		return this.whenEntered(false).then(()=>this._conversation.goToMessage(messageId));
	}
	whenEntered(waitTillSuccessful){
		if(this._enteredSuccessfully)return Promise.resolve(this);
		return new Promise((resolve, reject)=>{
			if(!this._whenEntereds)
				this._whenEntereds = [];
			if(waitTillSuccessful)
				this._whenEntereds.push([resolve]);
			else
				this._whenEntereds.push([resolve, reject]);
		});
	}
	_handleEnteredRoom({info}){
		this._enteredRoom = true;
		this._setInfo(info);
		this._settings?.update(info);
		this._dispatchWhenEnteredRooms(true, this);
	}
	_handleUpdateToChatRoomInfo({info}){
		this._setInfo(info);
		this._settings?.update(info);
	}
	_handleFailedEnterRoom({failedReason, joinFailedReason, visibility}){
		this._conversation._loadingHandleInitialize.dispose();
		this._users._loadingHandleInitialize.dispose();
		let message, options = [{text:'OK', callback:this.destroy}];
		switch(joinFailedReason){
			case JoinFailedReason.Banned:
				message ='You\'re banned from this room!';
				break;
			case JoinFailedReason.Closed:
				message ='The room is closed to new members at the moment :(. Maybe try later!';
				break;
			case JoinFailedReason.NotInvited:
				if(visibility!==RoomVisibility.Public){
					const requiredInviteString = RoomVisibility.getRequiredInviteString(visibility);
					message = isNullOrUndefined(requiredInviteString)
						?'You\'re not a member and need an invite to join'
						:'You\'re not invited and the room requires '+requiredInviteString;	
					break;
				}
			case JoinFailedReason.ServerError:
			default:
				message ='A server error occurred';				
				options = [{text:'Retry', callback:this._retryJoin},{text:'Exit', callback:this.destroy}];
				break;
		}
		Dialogs.show({
			options, 
			message,
			type:DialogType.Error,
			onClickClose:this.destroy,
			onClickOff:this.destroy
		});
		this._dispatchWhenEnteredRooms(false, new Error(message));
	}
	_dispatchWhenEnteredRooms(success, payload){
		if(success){
			this._enteredSuccessfully = true;
			this._whenEntereds?.forEach(w=>w[0](payload));
			this._whenEntereds = null;
			return;
		}
		let newEntries = null;
		const entries = this._whenEntereds;
		if(entries){
			for(let i=0; i<entries.length; i++){
				const entry = entries[i];
				const hasError = entry.length>1;
				if(hasError){
					try{
						entry[0](payload);
					}
					catch(err){
						console.error(err);
					}
				}
				else{
					if(!newEntries)newEntries = [];
					newEntries.push(entry);
				}
			}
		}
		this._whenEntereds = newEntries;
	}
	_retryJoin(){
		this._eChatRoomAPI.retryJoin();
	}
}