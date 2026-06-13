import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import Conversation from './Conversation';
import Menu from './Menu';
import RoomUsersPanel from './RoomUsersPanel';
import RoomSettings from './RoomSettings';
import './Room.css';
export default class Room{
	constructor({model}){
		this._model = model;
		this.dispose = this.dispose.bind(this);
		this._visibleChanged = this._visibleChanged.bind(this);
		this._createSettings = this._createSettings.bind(this);
		this._element = E.div('room');
		this._users = new RoomUsersPanel({model:model.users});
		this._users.element.classList.add('specific-menu');
		this._conversation = new Conversation({model:model.conversation});
		const menuElement = this._users.element;
		menuElement.classList.add('specific-menu');
		menuElement.classList.add('auto-height');
		this._element.appendChild(menuElement);
		this._element.appendChild(this._conversation.element);
		PropertyBindingFactory.standard(this, model, 'visible', this._visibleChanged);
		PropertyBindingFactory.standard(this, model, 'picture', this._pictureChanged);
		model.addEventListener('createSettings', this._createSettings);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._conversation.dispose();
		this._users.dispose();
		this.myBindings?.dispose();
	}
	_visibleChanged(value){
		_addElseRemoveClass(value, 'visible', this._element);
		this._conversation.setActive(value);
	}
	_createSettings(){
		if(!this._settings)
		{
			this._settings = new RoomSettings({model:this._model.settings});
			this._element.appendChild(this._settings.element);
		}
	}
	_pictureChanged(){
		
	}
}