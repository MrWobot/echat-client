import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './SentAssociateRequestsButton.css';
export default class SentAssociateRequestsButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications, hasArrowGoTo}) {
		super({model, disposes, icon:i('Sent'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Sent Requests':null, cssClass:'sent-associate-requests-button', hasArrowGoTo});
	}
}