import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './AcceptAssociateRequestButton.css';
export default class AcceptAssociateRequestButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications}) {
		super({model, disposes, icon:i('Tick'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Accept':null, cssClass:'accept-associate-request-button', hasArrowGoTo:false});
	}
}