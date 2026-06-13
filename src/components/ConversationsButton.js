import i from '../ui_core/i';
import IconNotificationButton from './IconNotificationButton';
import './ConversationsButton.css';
export default class ConversationsButton extends IconNotificationButton{
    constructor({model, disposes, showText}) {
		super({model, disposes, icon:i('Conversations'),
			methodNameClick:'showConversations', propertyNameNNotifications:'nConversationNotifications', 
		text:showText?'Conversations':null, cssClass:'conversations-button', hasArrowGoTo:showText});
	}
}