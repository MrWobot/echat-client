import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './RejectAssociateRequestButton.css';
export default class RejectAssociateRequestButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications}) {
		super({model, disposes, icon:i('Cross'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Reject':null, cssClass:'reject-associate-request-button', hasArrowGoTo:false});
	}
}