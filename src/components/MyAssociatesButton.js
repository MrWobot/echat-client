import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './MyAssociatesButton.css';
export default class MyAssociatesButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications, hasArrowGoTo}) {
		super({model, disposes, icon:i('Associates'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'My Associates':null, cssClass:'received-associate-requests-button', hasArrowGoTo});
	}
}