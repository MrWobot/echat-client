import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import DropDownMenuBase from '../DropDownMenuBase';
import './MenuDropDown.css';
export default class MenuDropDown extends DropDownMenuBase{
	constructor({model, noClickOffOns}){
		super({model, noClickOffOns, propertyNameVisible:'dropDownVisible'});
		this._element.classList.add('menu-drop-down');
		const createButton = this._createButton;
		[
			createButton(i('Chat'), i('ChatHover'), 'button-rooms', model.showChat, 'Chat'),
			createButton(i('Servers'), i('ServersHover'), 'button-chat-servers', model.showChatServers, 'Chat Servers'),
			createButton(i('RoomInvite'), i('RoomInviteHover'), 'button-room-invites', model.inviteToARoom, 'Room invites'),
			createButton(i('Pms'), i('PmsHover'), 'button-pm', model.showPms, 'Private Chat', i('PmsNotification'), 'hasPmsNotifications'),
			createButton(i('Nearby'), i('NearbyHover'), 'button-nearby', model.showNearby, 'Nearby'),
			createButton(i('Calendar'), i('CalendarHover'), 'button-calendar', model.showCalendar, 'Calendar'),
			createButton(i('Wall'), i('WallHover'), 'button-wall', model.showMyWall, 'My Wall'),
			createButton(i('Mention'), i('MentionHover'), 'button-mentions', model.showMentions, 'Mentions', i('MentionNotification'), 'hasMentionsNotifications'),
			createButton(i('Profile'), i('ProfileHover'), 'button-my-profile', model.showMyProfileEditor, 'My Profile'),
			createButton(i('Associates'), i('AssociatesHover'), 'button-associates', model.showAssociates, 'Associates', i('AssociatesNotification'), 'hasAssociatesNotifications'),
			createButton(i('Gear'), i('GearHover'), 'button-account-options', model.showAccountOptions, 'Account Options'),
			createButton(i('Theme'), i('ThemeHover'), 'button-theme', model.showThemes, 'Themes'),
			createButton(i('Leave'), i('LeaveHover'), 'button-log-out', model.logOut, 'Log Out')
		].forEach(b=>this._element.appendChild(b));
	}
}