import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './SettingsButton.css';
export default class SettingsButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications}) {
		super({model, disposes, icon:i('Gear'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Settings':null, cssClass:'settings-button', hasArrowGoTo:showText});
	}
}