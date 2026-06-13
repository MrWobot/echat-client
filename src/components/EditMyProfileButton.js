import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './AcceptAssociateRequestButton.css';
export default class EditMyProfileButton extends IconNotificationButton{
    constructor({model, disposes, showText, methodNameClick}) {
		super({model, disposes, icon:i('Edit'),
			methodNameClick, 
		text:showText?'Edit Profile':null, cssClass:'edit-my-profile-button', hasArrowGoTo:true});
	}
}