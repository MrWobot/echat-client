import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './CancelAssociateRequestButton.css';
export default class CancelAssociateRequestButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications}) {
		super({model, disposes, icon:i('Cross'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Cancel':null, cssClass:'cancel-associate-request-button', hasArrowGoTo:false});
	}
}