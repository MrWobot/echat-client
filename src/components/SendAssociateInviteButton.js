import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
export default class SendAssociateInviteButton extends IconNotificationButton{
    constructor({model, disposes, methodNameClick}) {
		super({model, disposes, icon:i('Sent'),
			methodNameClick, 
		text:'Send Invite', cssClass:'send-associate-invite-button',
			hasArrowGoTo:false});
	}
}