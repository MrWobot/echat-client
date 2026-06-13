import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import eventEnable from '../../core/eventEnable';
import RoomConversationViewModel from './RoomConversationViewModel';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MainMenuViewModel from './MainMenuViewModel';
import RoomUsersViewModel from './RoomUsersViewModel';
import EChatRoomAPI from '../../api/EChatRoomAPI';
import EChatUserAPI from '../../api/EChatUserAPI';
import RoomViewModel from './RoomViewModel';
import Dialogs from '../../dialogs/Dialogs';
import RemoveRoomUserFailedReason from '../../enums/RemoveRoomUserFailedReason';
const MAX_N_ROOMS_LOADED_AT_ONCE = 2;
export default class RoomsViewModel{
	constructor({}){
		eventEnable(this);
		this.dispose = this.dispose.bind(this);
		this.goToMessage = this.goToMessage.bind(this);
		this.showRoom = this.showRoom.bind(this);
		this.leaveCurrent = this.leaveCurrent.bind(this);
		this._setVisibleRoom= this._setVisibleRoom.bind(this);
		this._setContextInfo = this._setContextInfo.bind(this);
		this._overflowEntries = this._overflowEntries.bind(this);
		this._destroy= this._destroy.bind(this);
		this._entries =[];
		exposeBinding(this, 'menuExpanded', ()=>this.menuExpanded, (value)=>this.menuExpanded = value);
		exposeBinding(this, 'roomDropdownVisible', ()=>this.roomDropdownVisible, (value)=>this.roomDropdownVisible = value);
		exposeBinding(this, 'activeRoom', ()=>this.activeRoom);
		exposeBinding(this, 'contextInfo', ()=>this.contextInfo);
		exposeBinding(this, 'entries', ()=>this.entries);
		
	}
	get entries(){
		return this._entries;
	}
	get contextInfo(){
		return this._contextInfo;
	}
	get activeRoom(){
		return this._activeRoom;
	}
	_setContextInfo(value){
		if(this._contextInfo===value)return;
		this._contextInfo = value;
		this.bindingsHandler.changed('contextInfo', value);
	}
	get menuExpanded(){
		return this._menuExpanded;
	}
	set menuExpanded(value){
		if(this._menuExpanded===value)return;
		this._menuExpanded = value;
		this.bindingsHandler.changed('menuExpanded', value);
	}
	get roomDropdownVisible(){
		return this._roomDropdownVisible;
	}
	set roomDropdownVisible(value){
		if(this._roomDropdownVisible===value)return;
		this._roomDropdownVisible = value;
		this.bindingsHandler.changed('roomDropdownVisible', value);
	}
	showSettings(){
		this._activeRoom?.showSettings();
	}
	goToMessage({conversationId, messageId}){
		this.showRoom(conversationId).goToMessage(messageId);
	}
	showRoom(conversationId){
		let room = this._entries.filter(r=>r.conversationId===conversationId)[0];
		if(isNullOrUndefined(room)){
			room = new RoomViewModel({
				conversationId, 
				showRoomsMenu:this._showRoomsMenu, 
				menuViewModel:this._menuViewModel,
				mainMenuCallbacks:this._mainMenuCallbacks,
				destroy:this._destroy
			});
			this._entries.push(room);
			this._overflowEntries();
			this.bindingsHandler.changed('entries', this._entries);
		}
		else{
			const index = this._entries.indexOf(room)
			this._entries.splice(index, 1);
			this._entries.push(room);
		}
		this._setVisibleRoom(room);
		this.dispatchEvent({type:'active'});
		return room;
	}
	_setVisibleRoom(value){
		if(value===this._activeRoom)return;
		if(this._activeRoom)
		{
			this._bindingActiveRoomContextInfo?.dispose();
			this._activeRoom.visible = false;
		}
		this._activeRoom = value;
		this.bindingsHandler.changed('activeRoom', value);
		if(!value)return;
		this._bindingActiveRoomContextInfo = PropertyBindingFactory.standard(this, value, 'info', (info)=>{
			if(isNullOrUndefined(info)){
				this._setContextInfo(null);
				return;
			}
			const {name, mainPicture}=info;
			this._setContextInfo({title:name, picture:mainPicture, clicked:()=>{
					setTimeout(()=>this.roomDropdownVisible=true, 0);
				}
			});
		});
		value.visible = true;
	}
	_overflowEntries(){
		if(this._entries.length<=MAX_N_ROOMS_LOADED_AT_ONCE)
			return false;
		do{
			const room = this._entries.splice(0, 1)[0];
			room.dispose();
		}
		while(this._entries.length>MAX_N_ROOMS_LOADED_AT_ONCE);
		return true;
	}
	leaveCurrent(){
			const { activeRoom }= this;
			if(!activeRoom)return;
			const {conversationId} = activeRoom;
		const onSuccess = ()=>this._destroy(activeRoom);
		EChatUserAPI.instance.leaveRoom({conversationId, allowRemoveOnlyFullAdmin:false})
		.then(({failedReason})=>{
			switch(failedReason){
				case RemoveRoomUserFailedReason.OnlyAdmin:					
					Dialogs.show({
						options:[
							{text:'Modify admins'},
							{text:'Yes', callback:()=>{							
								EChatUserAPI.instance.leaveRoom({conversationId, allowRemoveOnlyFullAdmin:true})
								.then(onSuccess).catch(console.error);
							}}, 
							{text:'No'}
						], 
						message:`You're the only admin. Are you sure you wish to leave without assigning another?`,
						//type:DialogType.Error
					});
					return;
				default:
					onSuccess();
					return;
			}
		}).catch(console.error);
	}
	_destroy(room){
		const entries = this._entries;
		const index = entries.indexOf(room);
		if(index>=0){
			entries.splice(index, 1);
			this._entries = entries;
			this.bindingsHandler.changed('entries', entries);
			room.dispose();
			let newActiveRoom = entries[entries.length-1];
			this._setVisibleRoom(newActiveRoom);
		}
	}
	dispose(){
		this._entries.forEach(e=>e.dispose());
		this.bindingsHandler?.dispose();
	}
}