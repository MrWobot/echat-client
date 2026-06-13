import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Constants from '../../constants/Generated';
import Storage from '../../core/Storage';
import Handles from '../../core/Handles';
import Themes from '../../themes/echat/Themes';
import RoomInvitesViewModel from './RoomInvitesViewModel';
import EChatShowing from '../../enums/EChatShowing';
import MentionsViewModel from '../../view_models/echat/MentionsViewModel';
import HashTagSearchMenuViewModel from '../../view_models/echat/HashTagSearchMenuViewModel';
import CurrentUserId from '../../authentication/CurrentUserId';
export default class MainMenuViewModel{
	constructor({echatViewModel, usersViewModel, mentionsViewModel, pmsViewModel}){
		this._echatViewModel = echatViewModel;
		const {showChat, showChatServers, showPms, showCalendar, showMyWall, logOut, showMyProfile, showAssociates, showNearby,
			showInvites, mentions, leaveServer}=echatViewModel;
		this._mentions = mentions;
		this._showChat = showChat;
		this._showPms = showPms;
		this.leaveServer = leaveServer;
		this.showInvites = showInvites;
		this._logOut = logOut;
		this._showMyProfile = showMyProfile;
		this.showAssociates = showAssociates;
		this.showNearby = showNearby;
		this.showCalendar = showCalendar;
		this.showMyWall = showMyWall;
		this.dispose = this.dispose.bind(this);
		this.showChat = this.showChat.bind(this);
		this.showDropDownMenu = this.showDropDownMenu.bind(this);
		this.showThemes=this.showThemes.bind(this);
		this.showPms=this.showPms.bind(this);
		this.showAccountOptions=this.showAccountOptions.bind(this);
		this.showMyProfileEditor=this.showMyProfileEditor.bind(this);
		this.showChatServers = showChatServers;
		this.logOut=this.logOut.bind(this);
		this._setContextInfo= this._setContextInfo.bind(this);
		this._showingChanged= this._showingChanged.bind(this);
		this._getContext = this._getContext.bind(this);
		this.showRoomSettings = this.showRoomSettings.bind(this);
		this.intiteToThisRoom = this.intiteToThisRoom.bind(this);
		this.inviteToARoom = this.inviteToARoom.bind(this);
		this.clickedContextInfo = this.clickedContextInfo.bind(this);
		this._configureNotifications = this._configureNotifications.bind(this);
		this._setHasNotifications = this._setHasNotifications.bind(this);
		this.showMentions = ()=>this.mentionsExpanded = true;
		this.showHashTagSearch = ()=>this.hashTagSearchExpanded = true;
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'dropDownVisible', ()=>this.dropDownVisible, (value)=>this.dropDownVisible = value);
		exposeBinding(this, 'contextInfo', ()=>this.contextInfo);
		PropertyBindingFactory.standard(this, echatViewModel, 'showing', this._showingChanged);
		exposeMethod(this, 'showAccountOptions', this.showAccountOptions);
		exposeMethod(this, 'showMyProfileEditor', this.showMyProfileEditor);
		exposeMethod(this, 'logOut', this.logOut);
		exposeMethod(this, 'dropDownVisible', this.dropDownVisible);
		exposeBinding(this, 'specificMenuVisible', ()=>this.specificMenuVisible, (value)=>this.specificMenuVisible = value);
		exposeBinding(this, 'mentionsExpanded', ()=>this.mentionsExpanded, (value)=>this.mentionsExpanded = value);
		exposeBinding(this, 'hashTagSearchExpanded', ()=>this.hashTagSearchExpanded, (value)=>this.hashTagSearchExpanded = value);
		PropertyBindingFactory.standard(this, MentionsViewModel, 'instance', (value)=>{
			this._propertyBindingMentionsExpanded?.dispose();
			this._mentions = value;
			if(!value){
				this._propertyBindingMentionsExpanded = null;
				return;
			}
			this._propertyBindingMentionsExpanded = PropertyBindingFactory.standard(
				this, value, 'visible', (value)=>this.bindingsHandler
					.changed('mentionsExpanded', this.mentionsExpanded)
				);
		});
		PropertyBindingFactory.standard(this, HashTagSearchMenuViewModel, 'instance', (value)=>{
			this._propertyBindingHashTagSearchExpanded?.dispose();
			this._hashTagSearchMenu = value;
			if(!value){
				this._propertyBindingHashTagSearchExpanded = null;
				return;
			}
			this._propertyBindingHashTagSearchExpanded = PropertyBindingFactory.standard(
				this, value, 'visible', (value)=>this.bindingsHandler
					.changed('hashTagSearchExpanded', this.hashTagSearchExpanded)
				);
		});
		exposeBinding(this, 'roomPinned', ()=>this.roomPinned, (value)=>this.roomPinned = value);
		exposeBinding(this, 'roomDropdownVisible', ()=>this.roomDropdownVisible, (value)=>this.roomDropdownVisible = value);
		exposeBinding(this, 'roomInfo', ()=>this.roomInfo);
		PropertyBindingFactory.standard(this, echatViewModel, 'rooms', (rooms)=>{
			this._bindingRoom?.dispose();
			this._bindingRoomDropdownVisible?.dispose();
			this._bindingPinned?.dispose();
			this._rooms = rooms;
			if(!rooms)return;
			this._bindingRoomDropdownVisible = PropertyBindingFactory.standard(this, rooms, 'roomDropdownVisible', (roomDropdownVisible)=>{
					this.bindingsHandler.changed('roomDropdownVisible', roomDropdownVisible);
			});
			this._bindingRoom = PropertyBindingFactory.standard(this, rooms, 'activeRoom', (activeRoom)=>{
				this._activeRoom = activeRoom;
				this._bindingPinned?.dispose();
				this._bindingRoomInfo?.dispose();
				if(!activeRoom){
					return;
				}
				this._bindingPinned = PropertyBindingFactory.standard(this, activeRoom, 'pinned', (pinned)=>{
					this.bindingsHandler.changed('roomPinned', pinned);
				});		
				this._bindingRoomInfo = PropertyBindingFactory.standard(this, activeRoom, 'info', (info)=>{
					this.bindingsHandler.changed('roomInfo', info);
				});
			});
		});
		exposeBinding(this, 'hasPmsNotifications', ()=>this.hasPmsNotifications);
		exposeBinding(this, 'hasAssociatesNotifications', ()=>this.hasAssociatesNotifications);
		exposeBinding(this, 'hasMentionsNotifications', ()=>this.hasMentionsNotifications);
		exposeBinding(this, 'hasNotifications', ()=>this.hasNotifications);
		this._configureNotifications({usersViewModel, mentionsViewModel, pmsViewModel});
		
	}
	get roomDropdownVisible(){
		return this._rooms?.roomDropdownVisible;
	}
	set roomDropdownVisible(value){
		if(!this._rooms)return;
		this._rooms.roomDropdownVisible = value;
	}
	get mentionsExpanded(){
		if(!this._mentions)
			return false;
		return this._mentions.visible;
	}
	set mentionsExpanded(value){
		if(!this._mentions){
			if(!value)
				return;
			this._mentions = MentionsViewModel.instance;
		}
		this._mentions.visible = value;
	}
	get hashTagSearchExpanded(){
		if(!this._hashTagSearchMenu)
			return false;
		return this._hashTagSearchMenu.visible;
	}
	set hashTagSearchExpanded(value){
		if(!this._hashTagSearchMenu){
			if(!value)
				return;
			this._hashTagSearchMenu = HashTagSearchMenuViewModel.instance;
		}
		this._hashTagSearchMenu.visible = value;
	}
	get roomPinned(){
		return this._activeRoom?.pinned;
	}
	set roomPinned(value){
		if(!this._activeRoom)return;
		this._activeRoom.pinned = value;
	}
	get roomInfo(){
		return this._activeRoom?.info;
	}
	get iAmAdministrator(){
		return this._activeRoom?.info?.administrators?.find(a=>a.userId===CurrentUserId.get())?true:false;
	}
	get contextInfo(){
		return this._contextInfo;
	}
	_setContextInfo(value){
		if(this._contextInfo===value)return;
		this._contextInfo = value;
		this.bindingsHandler.changed('contextInfo', value);
	}
	get specificMenuVisible(){
		return this._specificMenuVisible;
	}
	set specificMenuVisible(value){
		if(this._specificMenuVisible===value)return;
		this._specificMenuVisible = value;
		this.bindingsHandler.changed('specificMenuVisible', value);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get dropDownVisible(){
		return this._dropDownVisible;
	}
	set dropDownVisible(value){
		if(this._dropDownVisible===value)return;
		this._dropDownVisible = value;
		this.bindingsHandler.changed('dropDownVisible', value);
	}
	clickedContextInfo(){
		const {clicked}=this._contextInfo;
		if(clicked)clicked();
	}
	showRoomSettings(){
		this._activeRoom.showSettings();
	}
	intiteToThisRoom(){
		RoomInvitesViewModel.instance.show({room:this._activeRoom});
	}
	inviteToARoom(){
		RoomInvitesViewModel.instance.show({});
	}
	takeMenuVisibleHandle(){
		return this._specificMenuVisibleHandles.take();
	}
	//themes
	//Pms
	//my profile
	//log oute
	showThemes(){
		Themes.menuVisible = true;
	}
	showPms(){
		this._showPms();
	}
	showAccountOptions(){
		
	}
	showMyProfileEditor(){
		this._showMyProfile();
	}
	logOut(){
		this._logOut();
	}
	showDropDownMenu(){
		this.dropDownVisible = !this.dropDownVisi;
	}
	showChat(){
		this._showChat();
	}
	_showingChanged(value){
		if(this._showing === value)return;
		this._showing = value;
		const context = this._getContext(value);
		if(!context){
			this._propertyBindingContextInfo?.dispose();
			this._propertyBindingContextInfo = null;
			this._context = null;
			return;
		}
		if(context===this._context){
			return;
		}
		this._context = context;
		this._propertyBindingContextInfo?.dispose();
		this._propertyBindingContextInfo = PropertyBindingFactory.standard(this, context, 'contextInfo', 
			(contextInfo)=>{
				this._setContextInfo(contextInfo);
		});
	}
	_getContext(showing){
		const e = this._echatViewModel;
		switch(showing){
			case EChatShowing.Pms:
				return e.pms;
			case EChatShowing.Rooms:
				return e.rooms;
			case EChatShowing.Users:
				return e.users;
			case EChatShowing.Nearby:
				return e.nearby;
			default:
				return null;
		}
	}
	dispose(){
		this._bindingRoom?.dispose();
		this._bindingRoomDropdownVisible?.dispose();
		this._bindingPinned?.dispose();
		this._propertyBindingMentionsExpanded?.dispose();
		this._propertyBindingHashTagSearchExpanded?.dispose();
		this._propertyBindingContextInfo?.dispose();
		this.bindingsHandler?.dispose();
	}
	get hasAssociatesNotifications(){
		return this._bindingHasAssociatesNotifications.get();
	}
	get hasNotifications(){
		return this._hasNotifications;
	}
	_setHasNotifications(value){
		if(value===this._hasNotifications)return;
		this._hasNotifications = value;
		this.bindingsHandler.changed('hasNotifications', value);
	}
	get hasAssociatesNotifications(){
		return this._bindingHasAssociatesNotifications.get();
	}
	get hasPmsNotifications(){
		return this._bindingHasPmsNotifications.get();
	}
	get hasMentionsNotifications(){
		return this._bindingHasMentionsNotifications.get();
	}
	_configureNotifications({usersViewModel, mentionsViewModel, pmsViewModel}){
		const bindings = [];
		const createBinding = (model, propertyNameOnModel, propertyNameOnThis)=>{
			let lastValue;
			const binding = PropertyBindingFactory.standard(this, model, propertyNameOnModel, 
				(value)=>{
					this.bindingsHandler.changed(propertyNameOnThis, value);
					const hasNotifications = bindings.find(b=>b.get())?true:false;
					this._setHasNotifications(hasNotifications);
					if(lastValue!==value){
						lastValue = value;
						this.bindingsHandler.changed(propertyNameOnThis, lastValue);
					}
				},
				true
			);
			lastValue = binding.get();
			bindings.push(binding);
			return binding;
		};
		this._bindingHasAssociatesNotifications = createBinding(
			usersViewModel.associates, 'hasReceivedRequests', 'hasAssociatesNotifications');
		this._bindingHasMentionsNotifications = createBinding(
			mentionsViewModel, 'hasNotifications', 'hasMentionsNotifications');
		this._bindingHasPmsNotifications = createBinding(
			pmsViewModel, 'hasNotifications', 'hasPmsNotifications');
	}
}