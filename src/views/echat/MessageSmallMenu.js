import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import GenericPopupMenu from '../../components/GenericPopupMenu';
import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import './MessageSmallMenu.css';
export default class MessageSmallMenu{
	constructor({model}){
		this._model = model;
		const disposes = (this._disposes = []);
		const element = (this._element = E.div('message-small-menu'));
		this._smallVisibleChanged = this._smallVisibleChanged.bind(this);
		this._handleMouseEnter = this._handleMouseEnter.bind(this);
		this._handleMouseLeave = this._handleMouseLeave.bind(this);
		const emoticonsButton = _createImageHoverButton(
			i('Emoticon'), i('EmoticonHover'), 'emoticons', model.react, disposes, true);
		const editButton = _createImageHoverButton(
			i('Edit2'), i('EditHover'), 'edit', model.edit, disposes, true);
		const expandButton = _createImageHoverButton(
			i('Ellipsis'), i('EllipsisHover'), 'expand', model.expand, disposes, true);
		const replyButton = _createImageHoverButton(
			i('Reply'), i('ReplyHover'), 'reply', model.reply, disposes, true);
		[replyButton, editButton, emoticonsButton, expandButton]
		.forEach(e=>this._element.appendChild(e));
		PropertyBindingFactory.standard(this, model, 'smallVisible', this._smallVisibleChanged);
		element.addEventListener('mouseenter', this._handleMouseEnter);
		element.addEventListener('mouseleave', this._handleMouseLeave);
	}
	get element(){
		return this._element;
	}
	_smallVisibleChanged(value){
		const element = this._element;
		_addElseRemoveClass(value, 'visible', element);
		this._currentMessageView?.element.classList.remove('message-small-menu-showing-for');
		if(value){
			const {view, position} = value;
			view.element.classList.add('message-small-menu-showing-for');
			this._currentMessageView = view;
			_addElseRemoveClass(value.isMe, 'is-me', element);
			_addElseRemoveClass(!value.isMe, 'is-not-me', element);
			const left = position[0] - (element.offsetWidth);
			let parent = view.element.parentNode;
			for(var i=0; i<5; i++){
				if(!parent||parent.classList.contains('messages'))
					break;
				parent = parent.parentNode;
			}
			let top = position[1] - (element.offsetHeight);
			if(parent){
				const parentBounds = getAbsoluteRectangle(parent);
				if(top<parentBounds.t)
					top = parentBounds.t;
				/*else{
					const parentBottom = parentBounds.t+parentBounds.h;
					if(position[1]>=parentBottom){
						top = parentBottom- this._element.offsetHeight;
					}
				}*/
			}
			element.style.left = `${left}px`;
			element.style.top = `${top}px`;
		}
		else{
			this._currentMessageView = null;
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