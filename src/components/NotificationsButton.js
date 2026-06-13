import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './NotificationsButton.css';
export default class NotificationsButton extends IconNotificationButton{
    constructor({model, disposes, showText}) {
		super({model, disposes, icon:i('Notifications'),
			methodNameClick:'showNotifications', propertyNameNNotifications:'nNotifications', 
		text:showText?'Notifications':null, cssClass:'notifications-button', hasArrowGoTo:showText});
	}
}