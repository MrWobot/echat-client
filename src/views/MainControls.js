import E from '../ui_core/E';
import appendChildren from '../ui_core/appendChildren';
import _createButton from '../ui_core/_createButton';
import NotificationsButton from '../components/NotificationsButton';
import ConversationsButton from '../components/ConversationsButton';
import ScheduleButton from '../components/ScheduleButton';
import CalendarButton from '../components/CalendarButton';
import AccountButton from '../components/AccountButton';
import AssociatesButton from '../components/AssociatesButton';
import './MainControls.css';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
export default class MainControls{
	constructor({model}){
		this._disposes =[];
		this._element = E.div('main-controls');
		this._logInButton = _createButton('Log In', 'log-in-button', 
			model.logIn, this._disposes);
		this._associatesButton = new AssociatesButton({disposes:this._disposes, model, 
			methodNameClick:'clickedAssociates', propertyNameNNotifications:'nAssociateNotifications'});
			
		this._conversationsButton = new ConversationsButton({disposes:this._disposes, model,
			methodNameClick:'clickedConversations', propertyNameNNotifications:'nConversationNotifications'});
			
		this._calendarButton = new CalendarButton({disposes:this._disposes, model,
			methodNameClick:'clickedCalendar', propertyNameNNotifications:'nCalendarNotifications'});
			
		this._notificationsButton = new NotificationsButton({disposes:this._disposes, model,
			methodNameClick:'clickedNotifications', propertyNameNNotifications:'nNotifications'});
			
		this._scheduleButton = new ScheduleButton({disposes:this._disposes, model, 
			methodNameClick:'clickedSchedule'});
		
		this._accountButton = new AccountButton({disposes:this._disposes, model,
			methodNameClick:'clickedAccount'});
		this._element.appendChild(this._accountButton.element);
		this._element.appendChild(this._logInButton);
		this._element.appendChild(this._scheduleButton.element);
		this._element.appendChild(this._calendarButton.element);
		this._element.appendChild(this._notificationsButton.element);
		this._element.appendChild(this._conversationsButton.element);
		this._element.appendChild(this._associatesButton.element);
	}
	get element(){
		return this._element;
	}
}