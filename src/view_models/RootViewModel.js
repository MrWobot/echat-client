import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import exposeBinding from '../mvvm/exposeBinding';
import eventEnable from '../core/eventEnable';
import Handles from '../core/Handles';
import API from '../api/API';
import GlobalLocalStorage from '../local_storage/Global';
import DeviceStateManager from '../state/DeviceStateManager';
import CurrentUserId from '../authentication/CurrentUserId';
import SnippetsViewModel from './SnippetsViewModel';
import SearchesViewModel from './SearchesViewModel';
import NotificationsViewModel from './NotificationsViewModel';
import ConversationsViewModel from './ConversationsViewModel';
import ScheduleViewModel from './ScheduleViewModel';
import CalendarViewModel from './CalendarViewModel';
import MainControlsViewModel from './MainControlsViewModel';
import AuthenticationViewModel from './AuthenticationViewModel';
import UsersViewModel from './UsersViewModel';
export default class RootViewModel{
	constructor(){
		eventEnable(this);
		enableAcceptBindings(this);
		this.logOut = this.logOut.bind(this);
		this.logIn = this.logIn.bind(this);
		this._currentUserIdChanged = this._currentUserIdChanged.bind(this);
		this._dispatchLoggingOut = this._dispatchLoggingOut.bind(this);
		this._handleEntirePageBusyHandlesChange = this._handleEntirePageBusyHandlesChange.bind(this);
		this._setUsers = this._setUsers.bind(this);
		this._setConversations = this._setConversations.bind(this);
		this._setNotifications = this._setNotifications.bind(this);
		this._setCalendar = this._setCalendar.bind(this);
		this._setSchedule = this._setSchedule.bind(this);
		
		this._authentication = new AuthenticationViewModel({});
		const snippetsViewModel = new SnippetsViewModel({rootViewModel:this});
		this._snippets = snippetsViewModel;
		DeviceStateManager.initialize({snippetsViewModel});
		this._searches= new SearchesViewModel({snippetsViewModel});
		this._setConversations(new ConversationsViewModel({}));
		this._setNotifications(new NotificationsViewModel({}));
		this._setCalendar(new CalendarViewModel({}));
		this._setSchedule(new ScheduleViewModel({}));
		this._entirePageBusyHandles= new Handles();
		this._entirePageBusyHandles.addEventListener('change', this._handleEntirePageBusyHandlesChange);
		exposeBinding(this, 'entirePageBusy', ()=>this.entirePageBusy);
		exposeBinding(this, 'loggedIn', ()=>this.loggedIn);
		exposeBinding(this, 'conversations', ()=>this.conversations);
		exposeBinding(this, 'calendar', ()=>this.calendar);
		exposeBinding(this, 'notifications', ()=>this.notifications);
		exposeBinding(this, 'schedule', ()=>this.schedule);
		exposeBinding(this, 'users', ()=>this.users);
		PropertyBindingFactory.standard(this, CurrentUserId, 'value', this._currentUserIdChanged);
		this._mainControls = new MainControlsViewModel({ 
			rootViewModel:this
		});
	}
	get entirePageBusyHandles(){
		return this._entirePageBusyHandles;
	}
	get entirePageBusy(){
		return this._entirePageBusyHandles.taken;
	}
	get loggedIn(){
		return this._loggedIn;
	}
	_setLoggedIn(value){
		if(this._loggedIn===value)return;
		this._loggedIn = value;
		this.bindingsHandler.changed('loggedIn', value);
		if(value){
			this._setUsers(new UsersViewModel({logOut:this.logOut}));
			return;
		}
		this._setUsers(null);
	}
	get users(){
		return this._users;
	}
	_setUsers(value){
		if(value===this._users)return;
		this._users?.dispose();
		this._users = value;
		this.bindingsHandler.changed('users', value);
	}
	get authentication(){
		return this._authentication;
	}
	get conversations(){
		return this._conversations;
	}
	_setConversations(value){
		if(value===this._conversations)return;
		this._conversations?.dispose();
		this._conversations = value;
		this.bindingsHandler.changed('conversations', value);
	}
	get calendar(){
		return this._calendar;
	}
	_setCalendar(value){
		if(value===this._calendar)return;
		this._calendar?.dispose();
		this._calendar = value;
		this.bindingsHandler.changed('calendar', value);
	}
	get mainControls(){
		return this._mainControls;
	}
	get notifications(){
		return this._notifications;
	}
	_setNotifications(value){
		if(value===this._notifications)return;
		this._notifications?.dispose();
		this._notifications = value;
		this.bindingsHandler.changed('notifications', value);
	}
	get schedule(){
		return this._schedule;
	}
	_setSchedule(value){
		if(value===this._schedule)return;
		this._schedule?.dispose();
		this._schedule = value;
		this.bindingsHandler.changed('schedule', value);
	}
	get searches(){
		return this._searches;
	}
	get snippets(){
		return this._snippets;
	}
	logOut(){
		const handleBusy = this.entirePageBusyHandles.take();
		GlobalLocalStorage.setToken(null);
		this._dispatchLoggingOut();
		API.logOut().then(()=>{
			handleBusy.dispose();
			CurrentUserId.set(null);
		}).catch(err=>{
			handleBusy.dispose();
		});
	}
	logIn(){
		this._authentication.visible = true;
	}
	_currentUserIdChanged(value){
		this._setLoggedIn(value?true:false);	
	}
	_handleEntirePageBusyHandlesChange(){
		this.bindingsHandler.changed('entirePageBusy', this._entirePageBusyHandles.taken);
	}
	_dispatchLoggingOut(){
		this.dispatchEvent({type:'loggingOut'});
	}
}