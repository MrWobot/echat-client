import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './CounterAssociateRequestButton.css';
export default class CounterAssociateRequestButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications}) {
		super({model, disposes, icon:i('Return'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Counter':null, cssClass:'counter-associate-request-button', hasArrowGoTo:false});
	}
}