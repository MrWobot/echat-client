import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './AssociatesButton.css';
export default class AssociatesButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications}) {
		super({model, disposes, icon:i('Associates'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Associates':null, cssClass:'associates-button', hasArrowGoTo:showText});
	}
}