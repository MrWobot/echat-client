import i from '../../ui_core/i';
import _menuToggleButton from './_menuToggleButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import PmConversation from './PmConversation';
import ConversationSnapshotsAndFriends from './ConversationSnapshotsAndFriends';
import Menu from './Menu';
import './Pms.scss';
export default class Pms{
	constructor({model}){
		this._model = model;
		const disposes =[];
		this._disposes = disposes;
		this.dispose = this.dispose.bind(this);
		this._handleAddConversation = this._handleAddConversation.bind(this);
		this._pmChanged = this._pmChanged.bind(this);
		this._conversationSnapshotsAndFriends = new ConversationSnapshotsAndFriends({model:model.conversationSnapshotsAndFriends});
		this._conversationSnapshotsAndFriends.element.classList.add('specific-menu');
		this._element = E.div('pms');
		this._entriesWrapperElement = E.div('entries-wrapper');		
		this._entriesElement = E.div('entries');		
		const menuElement = this._conversationSnapshotsAndFriends.element;
		menuElement.classList.add('specific-menu');
		menuElement.classList.add('full-height');
		this._entriesWrapperElement.appendChild(this._entriesElement);
		this._element.appendChild(this._entriesWrapperElement);
		this._element.appendChild(menuElement);
		this._model.addEventListener('addConversation', this._handleAddConversation);
		this._menuHeaderElements = [
			_menuToggleButton({
				disposes, 
				img:i('Pms'), 
				imgActive:i('PmsHover'), 
				className:'button-pms', 
				me:this, 
				model, 
				propertyNameToggled:'menuExpanded'
			})
		];
		this._loadMessageElement = E.div('load-message');
		this._loadMessageElement.textContent = 'Click conversation to load';
		this._entriesWrapperElement.appendChild(this._loadMessageElement);
		PropertyBindingFactory.standard(this, model, 'pm', this._pmChanged);
	}
	get element(){
		return this._element;
	}
	get menuHeaderElements(){
		return this._menuHeaderElements;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this._model.removeEventListener('addConversation', this._handleAddConversation);
		this._conversationSnapshotsAndFriends.dispose();
		this.myBindings?.dispose();
	}
	_handleAddConversation({conversation}){		
		const view = new PmConversation({model:conversation});
		this._entriesElement.appendChild(view.element);
	}
	_pmChanged(value){
		value = value?true:false;
		_addElseRemoveClass(value, 'has-loaded-conversation', this._element);
		_addElseRemoveClass(!value, 'has-no-loaded-conversation', this._element);
	}
}