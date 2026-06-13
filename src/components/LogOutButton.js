import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './LogOutButton.css';
export default class LogOutButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications}) {
		super({model, disposes, icon:i('LogOut'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Log Out':null, cssClass:'log-out-button', hasArrowGoTo:false});
	}
}