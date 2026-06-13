import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './AlterAssociateRequestButton.css';
export default class AlterAssociateRequestButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications}) {
		super({model, disposes, icon:i('Edit'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Modify':null, cssClass:'alter-associate-request--button', hasArrowGoTo:false});
	}
}