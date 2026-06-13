import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './ReceivedAssociateRequestsButton.css';
export default class ReceivedAssociateRequestsButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications, hasArrowGoTo}) {
		super({model, disposes, icon:i('Envelope'), iconHover:i('EnvelopeHover'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Received Requests':null, cssClass:'received-associate-requests-button', hasArrowGoTo});
	}
}