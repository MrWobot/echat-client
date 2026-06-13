import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './AddAssociateButton.css';
export default class AddAssociateButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications, hasArrowGoTo}) {
		super({model, disposes, icon:i('AddAssociate'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'Add Associate':null, cssClass:'add-associates-button', hasArrowGoTo});
	}
}