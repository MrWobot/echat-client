import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import GenericPopupMenu from '../../components/GenericPopupMenu';
import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import ClickedOffManager from '../../ui_core/ClickedOffManager';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import './MessageBigMenu.css';
export default class MessageBigMenu{
	constructor({model}){
		this._model = model;
		const disposes = (this._disposes = []);
		const element = (this._element = E.div('message-big-menu'));
		this._bigVisibleChanged = this._bigVisibleChanged.bind(this);
		const reactionButton = _createImageHoverTextButton(
			i('Emoticon'), i('EmoticonHover'), 'emoticons', model.react, disposes, 'React', true);
		const editButton = _createImageHoverTextButton(
			i('Edit2'), i('EditHover'), 'edit', model.edit, disposes, 'Edit', true);
		const replyButton = _createImageHoverTextButton(
			i('Reply'), i('ReplyHover'), 'reply', model.reply, disposes, 'Reply', true);
		const deleteButton = _createImageHoverTextButton(
			i('Delete'), i('DeleteHover'), 'delete', model.delete, disposes, 'Delete', true);
		const copyButton = _createImageHoverTextButton(
			i('Copy'), i('CopyHover'), 'copy', model.copy, disposes, 'Copy', true);
		const alertButton = _createImageHoverTextButton(
			i('Alert'), i('AlertHover'), 'report', model.report, disposes, 'Report', true);
		[replyButton, editButton, reactionButton, deleteButton, copyButton, alertButton]
		.forEach(e=>this._element.appendChild(e));
		this._bindingBigVisible = PropertyBindingFactory.standard(this, model, 'bigVisible', this._bigVisibleChanged);
		this._clickedOffManager = new ClickedOffManager({
		element, hide:()=>this._bindingBigVisible.set(false)});
	}
	get element(){
		return this._element;
	}
	_bigVisibleChanged(value){
		const element = this._element;
		_addElseRemoveClass(value, 'visible', element);
		this._currentMessageView?.element.classList.remove('message-big-menu-showing-for');
		if(value){
			const { position, canDelete}= value;
			element.style.left = `${position[0] - element.offsetWidth}px`;
			let top = position[1] -(26);
			if(top + element.offsetHeight>document.body.offsetHeight)
				top = document.body.offsetHeight - element.offsetHeight;
			element.style.top = `${top}px`;
			const messageView = value.view;
			messageView.element.classList.add('message-big-menu-showing-for');
			this._currentMessageView = messageView;
			_addElseRemoveClass(value.isMe, 'is-me', element);
			_addElseRemoveClass(!value.isMe, 'is-not-me', element);
			_addElseRemoveClass(canDelete, 'can-delete', element);
			this._clickedOffManager.register();
		}
		else{
			this._currentMessageView = null;
			this._clickedOffManager?.dispose();
		}
	}
	_handleMouseEnter(){
		this._model.hovering = true;
	}
	_handleMouseLeave(){
		this._model.hovering = false;
	}
	dispose(){
		this._element.addEventListener('mouseenter', this._handleMouseEnter);
		this._element.addEventListener('mouseleave', this._handleMouseLeave);
		this.myBindings?.dispose();
		this._disposes.forEach(d=>d());
	}
}