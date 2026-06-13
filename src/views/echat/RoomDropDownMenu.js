import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import DropDownMenuBase from '../DropDownMenuBase';
import E from '../../ui_core/E';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import './RoomDropDownMenu.scss';
export default class RoomDropDownMenu extends DropDownMenuBase{
	constructor({model, noClickOffOns}){
		super({model, noClickOffOns, propertyNameVisible:'roomDropdownVisible'});
		this._element.classList.add('room-drop-down-menu');
		const createButton = this._createButton;
		[
			createButton(i('Gear'), i('GearHover'), 'button-settings', model.showRoomSettings, 'Settings'),
			createButton(i('RoomInvite'), i('RoomInviteHover'), 'button-invite', model.intiteToThisRoom, 'Invite'),
			createButton(i('Leave'), i('LeaveHover'), 'button-leave', model.leaveServer, 'Leave server')
		].forEach(b=>this._element.appendChild(b));
		PropertyBindingFactory.standard(this, model, 'roomInfo', (info)=>{
			_addElseRemoveClass(
				model.iAmAdministrator, 
				'i-am-administrator', 
				this._element
			); 
		});
		PropertyBindingFactory.standard(this, model, 'roomDropdownVisible', (value)=>{
			if(value){/*
				const {position} = value;
				let left = position.l+position.w - this._element.offsetWidth;
				if(left<0)left = 0;
				*/
				this._element.style.left = `$0px`;
			}
		});
	}
}