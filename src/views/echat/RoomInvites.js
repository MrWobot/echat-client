import i from '../../ui_core/i';
import E from '../../ui_core/E';
import a from '../../ui_core/a';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import RoomSelectionField from './RoomSelectionField';
import UserSelectionField from '../users/UserSelectionField';
import Button  from '../../tippler_ui/Button';
import isNullOrUndefinedOrEmptyString from '../../core/isNullOrUndefinedOrEmptyString';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import FieldType from '../../enums/FieldType';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import IconField from '../../components/IconField';
import createNoEntries from '../../components/createNoEntries';
import '../../components/MenuWithHeader.css';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MultimediaSubType from '../../enums/MultimediaSubType';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import RoomSearch from '../../views/echat/RoomSearch';
import UsernameSearch from '../../views/echat/UsernameSearch';
import InvitesShowing from '../../enums/InvitesShowing';
import OrderedItems from '../../tippler_ui/OrderedItems';
import RoomInviteEntry from './RoomInviteEntry';
import './RoomInvites.scss';
import '../../components/TitleButtons.scss';
export default class RoomInvites extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className:'room-invites', 
			hideOnClickedOff:true,
			propertyNameVisible:'visible',
			hasBlocker:true
		});
		this._menuElement.classList.add('title-buttons');
		const disposes = this._disposes;
		[
			_createImageHoverTextButton(i('Invite'), i('InviteHover'),
				'invite-button', model.showInvite, disposes, 'Invite'),
			_createImageHoverTextButton(i('Envelope'), i('EnvelopeHover'),
				'received-invites-button', model.showReceivedInvites, disposes, 'Received Invites'),
			_createImageHoverTextButton(i('Sent'), i('SentHover'),
				'sent-invites-button', model.showSentInvites, disposes, 'Sent Invites')
		].forEach(e=>this._titleElement.appendChild(e));
		this._showingChanged = this._showingChanged.bind(this);
		this._selectedRoomChanged = this._selectedRoomChanged.bind(this);
		this._selectedUserChanged = this._selectedUserChanged.bind(this);
		this._roomSelectionField = new RoomSelectionField({model:model.roomSelectionField});
		this._userSelectionField = new UserSelectionField({model:model.userSelectionField});
		this._sendInviteButton = new Button({
			model, disposes,
			className:'send-invite-button',
			model,
			img:i('Sent'), imgHovering:i('SentHover'),
			 imgDisabled:i('Sent'),
			propertyNameDisabled:'notFilledIn',  
			click:model.clickedSendInvite, text :'Send'
		});
		this._sentInviteEntriesElement = E.div('entries');
		this._receivedInviteEntriesElement = E.div('entries');
		[
			a(E.div('invite'), 
				this._roomSelectionField.element,
				this._userSelectionField.element,
				this._sendInviteButton.getElement()
			),
			(this._sentInvitesElement = a(E.div('sent-invites'),
				this._sentInviteEntriesElement,
				createNoEntries({
					me:this,
					propertyNameHasEntries:'hasSentInvites',
					model
				})
			)),
			(this._receivedInvitesElement = a(E.div('received-invites'),
				this._receivedInviteEntriesElement,
				createNoEntries({
					me:this,
					propertyNameHasEntries:'hasReceivedInvites',
					model
				})
			))
		].forEach((e)=>this._innerElement.appendChild(e));
		this._children = [this._roomSelectionField, this._userSelectionField, this._sendInviteButton];
		this._bindingSelectedRoom = PropertyBindingFactory.standard(this, model.roomSelectionField, 'selected', this._selectedRoomChanged);
		this._bindingSelectedUser = PropertyBindingFactory.standard(this, model.userSelectionField, 'selected', this._selectedUserChanged);
		PropertyBindingFactory.standard(this, model, 'showing', this._showingChanged);
		this._additionalElements = [RoomSearch.instance.element, UsernameSearch.instance.element];
		this._orderedItemsSentInvites = new OrderedItems({
			element:this._sentInviteEntriesElement, 
			model,  
			propertyNameItems:'sentInvites',
			createView:(model)=>{
				return new RoomInviteEntry({model});
			}});
		this._orderedItemsReceivedInvites = new OrderedItems({
			element:this._receivedInviteEntriesElement,
			model,  
			propertyNameItems:'receivedInvites',
			createView:(model)=>{
				return new RoomInviteEntry({model});
			}});
		PropertyBindingFactory.standard(this, model, 'receivedInvites', (value)=>{
			_addElseRemoveClass(isNullOrUndefined(value)||value.length<1, 'has-no-entries', this._receivedInvitesElement);
		});
		PropertyBindingFactory.standard(this, model, 'sentInvites', (value)=>{
			_addElseRemoveClass(isNullOrUndefined(value)||value.length<1, 'has-no-entries', this._sentInvitesElement);
		});
	}
	get roomSelectionField(){
		return this._roomSelectionField;
	}
	get userSelectionField(){
		return this._userSelectionField;
	}
	get element(){
		return this._element;
	}
	_selectedRoomChanged(value){
		_addElseRemoveClass(value, 'has-selected-room', this._menuElement);
	}
	_selectedUserChanged(value){
		_addElseRemoveClass(value, 'has-selected-user', this._menuElement);
	}
	_showingChanged(value){
		if(this._currentClassName)
			this._menuElement.classList.remove(this._currentClassName);
		if(isNullOrUndefined(value)){
			this._currentClassName = null;
			return;
		}
		this._currentClassName = InvitesShowing.getCssClass(value);
		this._menuElement.classList.add(this._currentClassName);
	}
	dispose(){
		this._orderedItemsReceivedInvites.dispose();
		this._orderedItemsSentInvites.dispose();
		this._roomSelectionField.dispose();
		this._userSelectionField.dispose();
		this.myBindings.dispose();
	}
}