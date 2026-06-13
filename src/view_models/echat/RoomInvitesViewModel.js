import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UploadPictureViewModel from '../multimedia/UploadPictureViewModel';
import MultimediaToken from '../../multimedia/MultimediaToken';
import RoomVisibility from '../../enums/RoomVisibility';
import Handles from '../../core/Handles';
import UploadMultimediaFields from '../../enums/UploadMultimediaFields';
import RoomSelectionFieldViewModel from './RoomSelectionFieldViewModel';
import UserSelectionFieldViewModel from '../users/UserSelectionFieldViewModel';
import Dialogs from '../../dialogs/Dialogs';
import InvitesShowing from '../../enums/InvitesShowing';
import RoomInviteEntryViewModel from './RoomInviteEntryViewModel';
import CurrentUserId from '../../authentication/CurrentUserId';
let params, instance;
export default class RoomInvitesViewModel{
	static initialize(paramsIn){
		if(!isNullOrUndefined(params)){
			throw new Error('Already initialized');
		}
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(params)){
			throw new Error('Not initialized');
		}
		if(isNullOrUndefined(instance)){
			instance = new RoomInvitesViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	static dispose(){
		instance?.dispose();
		instance = null;params = null;
	}
	constructor({api, showRoom}){
		this._api = api;
		this.dispose = this.dispose.bind(this);
		this.show = this.show.bind(this);
		this.clickedSendInvite = this.clickedSendInvite.bind(this);
		this.showInvite = this.showInvite.bind(this);
		this.showInvite = this.showInvite.bind(this);
		this.showSentInvites = this.showSentInvites.bind(this);
		this.showReceivedInvites = this.showReceivedInvites.bind(this);
		this._removeEntry = this._removeEntry.bind(this);
		this._showRoom = showRoom;
		this._loadSent = this._loadSent.bind(this);
		this._loadReceived = this._loadReceived.bind(this);
		this._handleAddRoomInvite = this._handleAddRoomInvite.bind(this);
		this._handleRemoveRoomInvite = this._handleRemoveRoomInvite.bind(this);
		this._busyHandles = new Handles({onChange:()=>this.bindingsHandler.changed('busy', this.busy)});
		this._roomSelectionField = new RoomSelectionFieldViewModel({api, callbackSelectedChanged:()=>{
			this._conversationId = this._roomSelectionField.selected?.conversationId;
			this.bindingsHandler.changed('notFilledIn', this.notFilledIn);			
		}});
		this._userSelectionField = new UserSelectionFieldViewModel({api, callbackSelectedChanged:()=>{
			this.bindingsHandler.changed('notFilledIn', this.notFilledIn);			
		}});
		this._showing = InvitesShowing.Invite;
		this._busyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('busy', value)});
		exposeBinding(this, 'busy', ()=>this.busy);
		exposeBinding(this, 'showRoomSearch', ()=>this.showRoomSearch);
		exposeBinding(this, 'notFilledIn', ()=>this.notFilledIn);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'showing', ()=>this.showing, (value)=>this.showing = value);
		exposeBinding(this, 'sentInvites', ()=>this.sentInvites, (value)=>this.sentInvites = value);
		exposeBinding(this, 'hasSentInvites', ()=>this.hasSentInvites);
		exposeBinding(this, 'receivedInvites', ()=>this.receivedInvites, (value)=>this.receivedInvites = value);
		exposeBinding(this, 'hasReceivedInvites', ()=>this.hasReceivedInvites);
		api.addEventListener('addRoomInvite', this._handleAddRoomInvite);
		api.addEventListener('removeRoomInvite', this._handleRemoveRoomInvite);
	}
	get hasSentInvites(){
		return !isNullOrUndefined(this._sentInvites)&&this._sentInvites.length>0;
	}
	get hasReceivedInvites(){
		return !isNullOrUndefined(this._receivedInvites)&&this._receivedInvites.length>0;
	}
	get roomSelectionField(){
		return this._roomSelectionField;
	}
	get userSelectionField(){
		return this._userSelectionField;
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
	get showing(){
		return this._showing;
	}
	set showing(value){
		if(this._showing === value)return;
		this._showing = value;
		this.bindingsHandler.changed('showing', value);
		if(isNullOrUndefined(value))return;
		switch(value){
			case InvitesShowing.SentInvites:
				this._loadSent();
				break;
			case InvitesShowing.ReceivedInvites:
				this._loadReceived();
				break;
		}
	}
	get notFilledIn(){
		return isNullOrUndefined(this.userSelectionField.selected)||!this._conversationId;
	}
	get sentInvites(){
		return this._sentInvites;
	}
	_setMySentInvites(value){
		this._sentInvites = value;
		this.bindingsHandler.changed('sentInvites', value);
		this.bindingsHandler.changed('hasSentInvites', this.hasSentInvites);
	}
	get receivedInvites(){
		return this._receivedInvites;
	}
	_setMyReceivedInvites(value){
		this._receivedInvites = value;
		this.bindingsHandler.changed('receivedInvites', value);
		this.bindingsHandler.changed('hasReceivedInvites', this.hasReceivedInvites);
	}
	get showRoomSearch(){
		return this._conversationId?false:true;
	}
	show({room, showing}){
		this.roomSelectionField.selected = room;
		this._conversationId = room?.conversationId;
		this.bindingsHandler.changed('showRoomSearch', this.showRoomSearch);
		this.visible = true;
		if(!isNullOrUndefined(showing))
		{
			this.showing = showing;
		}
	}
	clickedSendInvite(){
		if(isNullOrUndefined(this.userSelectionField.selected)){
			return;
		}
		const handle = this._busyHandles.take();
		this._api.roomInvite({
			otherUserId:this.userSelectionField.selected.userId,
			conversationId:this._conversationId
		}).then((res)=>{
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
	}
	showInvite(){
		this.showing = InvitesShowing.Invite;
	}
	showReceivedInvites(){
		this.showing = InvitesShowing.ReceivedInvites;
	}
	showSentInvites(){
		this.showing = InvitesShowing.SentInvites;
	}
	_loadSent(){
		const handle = this._busyHandles.take();
		try{
			this._api.getMySentInvites({}).then(({invites, success})=>{
				handle.dispose();
				if(!success)return;
				this._setMySentInvites(invites?.entries?.map(e=>
					new RoomInviteEntryViewModel({
						...e,
						api:this._api,
						showing:InvitesShowing.SentInvites,
						remove:this._removeEntry,
						showRoom:this._showRoom
					})));
			})
			.catch(err=>{
				console.error(err);
				handle.dispose();
			});
		}
		catch(err){
			console.error(err);
			handle.dispose();
		}
	}
	_loadReceived(){
		const handle = this._busyHandles.take();
		try{
			this._api.getMyReceivedInvites({}).then(({invites, success})=>{
				handle.dispose();
				if(!success)return;
				this._setMyReceivedInvites(invites?.entries?.map(e=>
					new RoomInviteEntryViewModel({
						...e, 
						api:this._api, 
						showing:InvitesShowing.ReceivedInvites,
						remove:this._removeEntry,
						showRoom:this._showRoom
					})));
			})
			.catch(err=>{
				console.error(err);
				handle.dispose();
			});
		}
		catch(err){
			console.error(err);
			handle.dispose();
		}
	}
	_removeEntry(entry, hide){
		switch(entry.showing){
			case InvitesShowing.SentInvites:
				if(!this._sentInvites)return;
				this._setMySentInvites(this._sentInvites.filter(s=>s!=entry));
				break;
			case InvitesShowing.ReceivedInvites:
				if(!this._receivedInvites)return;
				this._setMyReceivedInvites(this._receivedInvites.filter(s=>s!=entry));
				break;
			default:
				return;
		}
		if(hide)
			this.visible = false;
	}
	_handleAddRoomInvite(params){
		const {conversationId, userIdBeingInvited, userIdInviting} = params;
		const myUserId = CurrentUserId.get();
		const receivedInvite = userIdBeingInvited===myUserId;
		if(receivedInvite){
			if(!this._receivedInvites)this._receivedInvites = [];
			else{
				const existingReceivedInvite = this._receivedInvites
					.find(r=>r.conversationId===conversationId&&r.userId===userIdInviting);
				if(existingReceivedInvite)return;
			}
			this._receivedInvites.push(new RoomInviteEntryViewModel({
				conversationId,
				userId:userIdInviting,
				api:this._api, 
				showing:InvitesShowing.ReceivedInvites,
				remove:this._removeEntry,
				showRoom:this._showRoom
			}));
			this._setMyReceivedInvites(this._receivedInvites);
			return;
		}
		const sentInvite = userIdInviting===myUserId;
		if(sentInvite){
			if(!this._sentInvites)this._sentInvites = [];
			else{
				const existingSentInvite = this._sentInvites
					.find(s=>(s.conversationId===conversationId&&s.userId===userIdBeingInvited));
				if(existingSentInvite)return;
			}
			this._sentInvites.push(new RoomInviteEntryViewModel({
				conversationId,
				userId:userIdBeingInvited,
				api:this._api, 
				showing:InvitesShowing.SentInvites,
				remove:this._removeEntry,
				showRoom:this._showRoom
			}));
			this._setMySentInvites(this._sentInvites);
		}
	}
	_handleRemoveRoomInvite({conversationId, userIdBeingInvited, userIdInviting}){
		const myUserId = CurrentUserId.get();
		const receivedInvite = userIdBeingInvited===myUserId;
		if(receivedInvite){
			if(this._receivedInvites){
				this._setMyReceivedInvites(this._receivedInvites.filter(r=>r.conversationId!==conversationId||r.userId !== userIdInviting));
			}
		}
		const sentInvite = userIdInviting===myUserId;
		if(sentInvite){
			if(this._sentInvites){
				this._setMySentInvites(this._sentInvites.filter(s=>s.conversationId!==conversationId||s.userId !== userIdBeingInvited));
			}
		}
	}
	dispose(){
		this.bindingsHandler?.dispose();
		this._busyHandles.dispose();
	}
}
exposeBinding(RoomInvitesViewModel, 'instance', ()=>instance);