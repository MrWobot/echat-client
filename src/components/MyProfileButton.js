import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './MyProfileButton.css';
export default class MyProfileButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick, propertyNameNNotifications, hasArrowGoTo}) {
		super({model, disposes, icon:i('Profile'),
			methodNameClick, propertyNameNNotifications, 
		text:showText?'My Profile':null, cssClass:'my-profile-button', hasArrowGoTo});
	}
}