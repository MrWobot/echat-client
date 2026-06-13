import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import enableBindingToOthers from '../mvvm/enableBindingToOthers';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import exposeBinding from '../mvvm/exposeBinding';
import GlobalLocalStorage from '../local_storage/Global';
import Handles from '../core/Handles';
import isNullOrUndefined from '../core/isNullOrUndefined';
import API from '../api/API';
export default class MainControlsViewModel{
	constructor({rootViewModel}){
		enableAcceptBindings(this);
		enableBindingToOthers(this);
		if(isNullOrUndefined(rootViewModel)) throw new Error('rootViewModel');
		this._rootViewModel = rootViewModel;
		this.logIn = this.logIn.bind(this);
		this.clickedAssociates = this.clickedAssociates.bind(this);
		this.clickedConversations = this.clickedConversations.bind(this);
		this.clickedCalendar = this.clickedCalendar.bind(this);
		this.clickedNotifications = this.clickedNotifications.bind(this);
		this.clickedSchedule = this.clickedSchedule.bind(this);
		this.clickedAccount = this.clickedAccount.bind(this);
		this._usersViewModelChanged= this._usersViewModelChanged.bind(this);
		this._conversationsViewModelChanged= this._conversationsViewModelChanged.bind(this);
		this._notificationsViewModelChanged= this._notificationsViewModelChanged.bind(this);
		this._calendarViewModelViewModelChanged= this._calendarViewModelViewModelChanged.bind(this);
		this._scheduleViewModelViewModelChanged= this._scheduleViewModelViewModelChanged.bind(this);
		
		this._propertyBindingUsers = PropertyBindingFactory.standard(this, rootViewModel, 'users', this._usersViewModelChanged);
		this._propertyBindingConversations = PropertyBindingFactory.standard(this, rootViewModel, 'conversations', this._conversationsViewModelChanged);
		PropertyBindingFactory.standard(this, rootViewModel, 'notifications', this._notificationsViewModelChanged);
		PropertyBindingFactory.standard(this, rootViewModel, 'calendar', this._calendarViewModelViewModelChanged);
		PropertyBindingFactory.standard(this, rootViewModel, 'schedule', this._scheduleViewModelViewModelChanged);
		
		
		
		exposeBinding(this, 'nAssociateNotifications', ()=>this.nAssociateNotifications);
		exposeBinding(this, 'nConversationNotifications', ()=>this.nConversationNotifications);
		exposeBinding(this, 'nNotifications', ()=>this.nNotifications);
		exposeBinding(this, 'todaysDate', ()=>this.todaysDate);
		exposeBinding(this, 'hasCalendarEventComingUp', ()=>this.hasCalendarEventComingUp);
		exposeBinding(this, 'time', ()=>this.time);
		exposeBinding(this, 'hasScheduleEventComingUp', ()=>this.hasScheduleEventComingUp);
		exposeBinding(this, 'initials', ()=>this.initials);
	}
	get initials(){
		return this._usersViewModel?.account.initials;
	}
	get nAssociateNotifications(){
		if(isNullOrUndefined(this._propertyBindingNAssociateNotifications))return 0;
		return this._propertyBindingNAssociateNotifications.get();
	}
	_usersViewModelChanged(usersViewModel){
		if(this._usersViewModel===usersViewModel)return;
		this._usersViewModel = usersViewModel;
		this.bindingsHandler.changed('users', usersViewModel);
		this.bindingsHandler.changed('initials', this.initials);
		this._propertyBindingNAssociateNotifications?.dispose();
		this._propertyBindingNAssociateNotifications = null;
		if(usersViewModel){
			this._propertyBindingNAssociateNotifications = PropertyBindingFactory.standard(this, usersViewModel.account, 'nAssociateNotifications',
				()=>this.bindingsHandler.changed('nAssociateNotifications', this.nAssociateNotifications));
		}
	}
	get nConversationNotifications(){
		if(isNullOrUndefined(this._propertyBindingNConversationNotifications))return 0;
		return this._propertyBindingNConversationNotifications.get();
	}
	_conversationsViewModelChanged(conversationsViewModel){
		this._propertyBindingNConversationNotifications?.dispose();
		this._propertyBindingNConversationNotifications = null;
		if(conversationsViewModel)
			this._propertyBindingNConversationNotifications = PropertyBindingFactory.standard(this, conversationsViewModel, 'nNotifications', 
				()=>this.bindingsHandler.changed('nConversationNotifications', this.nConversationNotifications));
	}
	get _conversationsViewModel(){
		return this._propertyBindingConversations.get();
	}
	get nNotifications(){
		if(isNullOrUndefined(this._propertyBindingNNotifications))return 0;
		return this._propertyBindingNNotifications.get();
	}
	_notificationsViewModelChanged(notificationsViewModel){
		this._propertyBindingNNotifications?.dispose();
		this._propertyBindingNNotifications = null;
		if(notificationsViewModel)
			this._propertyBindingNNotifications = PropertyBindingFactory.standard(this, notificationsViewModel, 'nNotifications', 
				()=>this.bindingsHandler.changed('nNotifications', this.nNotifications) );
	}
	get todaysDate(){
		if(isNullOrUndefined(this._propertyBindingTodaysDate))
			return null;
		return this._propertyBindingTodaysDate.get();
	}
	get hasCalendarEventComingUp(){
		return this._propertyBindingHasCalendarEventComingUp?this._propertyBindingHasCalendarEventComingUp.get():false;
	}
	_calendarViewModelViewModelChanged(calendarViewModel){
		this._propertyBindingTodaysDate?.dispose();
		this._propertyBindingTodaysDate = null;
		this._propertyBindingHasCalendarEventComingUp?.dispose();
		this._propertyBindingHasCalendarEventComingUp = null;
		if(!calendarViewModel)return;
		this._propertyBindingTodaysDate = PropertyBindingFactory.standard(this, calendarViewModel, 'todaysDate',
			()=>this.bindingsHandler.changed('todaysDate', this.todaysDate));
		this._propertyBindingHasCalendarEventComingUp = PropertyBindingFactory.standard(this, calendarViewModel, 'hasCalendarEventComingUp', 
			()=>this.bindingsHandler.changed('hasCalendarEventComingUp', this.hasCalendarEventComingUp))
	}
	get time(){
		if(isNullOrUndefined(this._propertyBindingTime))return 0;
		return this._propertyBindingTime.get();
	}
	get hasScheduleEventComingUp(){
		if(isNullOrUndefined(this._propertyBindingHasScheduleEventComingUp))return false;
		return this._propertyBindingHasScheduleEventComingUp.get();
	}
	_scheduleViewModelViewModelChanged(scheduleViewModel){
		this._propertyBindingTime?.dispose();
		this._propertyBindingTime = null;
		this._propertyBindingHasScheduleEventComingUp?.dispose();
		this._propertyBindingHasScheduleEventComingUp = null;
		if(!scheduleViewModel)return;
		this._propertyBindingTime = PropertyBindingFactory.standard(this, scheduleViewModel, 'time', ()=>this.bindingsHandler.changed('time', this.time));
		this._propertyBindingHasScheduleEventComingUp = PropertyBindingFactory.standard(this, scheduleViewModel, 'hasScheduleEventComingUp', ()=>this.bindingsHandler.changed('hasScheduleEventComingUp', this.hasScheduleEventComingUp));
	}
	logIn(){
		this._rootViewModel.logIn();
	}
	clickedAssociates(){
		this._usersViewModel?.showAssociatesEditor();
	}
	clickedConversations(){
		this._conversationsViewModel.showConversations();
	}
	clickedCalendar(){
		
	}
	clickedNotifications(){
		
	}
	clickedSchedule(){
		
	}
	clickedAccount(){
		this._usersViewModel.account.showAccountWindow();
	}
}