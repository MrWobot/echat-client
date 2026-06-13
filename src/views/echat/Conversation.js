import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import _dynamicIcon from '../../ui_core/_dynamicIcon';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import _createTwoImageHoverTextButton from '../../ui_core/_createTwoImageHoverTextButton';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import Messages from './Messages';
import ConversationInput from './ConversationInput';
import MessageGroupWithoutIgnore from './MessageGroupWithoutIgnore';
import MessageGroupWithIgnore from './MessageGroupWithIgnore';
import MessageWithMultimediaAndReactionsAndReply from './MessageWithMultimediaAndReactionsAndReply';
import MessageEditor from './MessageEditor';
import spinner1 from '../../components/spinners/spinner1';
import WidthCssUpdater from '../../ui_core/WidthCssUpdater';
import buildNewLatestHandling from './buildNewLatestHandling';

import './Conversation.scss';
export default class Conversation{
	constructor({model, latestAtBottomElseTop, conversationInputAtBottomElseTop, useButtonBar, 
		createMessageGroup, createMessage, placeholder}){
		if(!model)throw new Error('model');
		this._model = model;
		if(!createMessageGroup)
			createMessageGroup = (params)=>model.hasIgnore?new MessageGroupWithIgnore(params):new MessageGroupWithoutIgnore(params);
		if(!createMessage)
			createMessage = (params)=>new MessageWithMultimediaAndReactionsAndReply(params);
		const disposes = (this._disposes = []);
		this.dispose= this.dispose.bind(this);
		this._handleEditMessage = this._handleEditMessage.bind(this);
		this._element = E.div('conversation');
		if(isNullOrUndefined(latestAtBottomElseTop))
			latestAtBottomElseTop = true;
		this._messages = new Messages({model, latestAtBottomElseTop,
			createMessageGroup, createMessage});
		this.conversationInputElement = (
			this._conversationInput = new ConversationInput({model, useButtonBar, placeholder, contextElement:this._element})).element;
		this.focusInput = this._conversationInput.focus;
		this._element.appendChild(this._messages.element);
		if(isNullOrUndefined(conversationInputAtBottomElseTop)
			?latestAtBottomElseTop
			:conversationInputAtBottomElseTop)
		{
			this._element.appendChild(this.conversationInputElement);
		}
		else{
			this._element.insertBefore(this.conversationInputElement, this._messages.element);
		}
		const newLatestButtons = [
		];
		const messagesElement = this._messages.element;
		if(latestAtBottomElseTop){
			[
				_createTwoImageHoverTextButton(i('DownArrow2'), i('DownArrowHover'),
				'new-messages-button', model.loadLatest, disposes, 'New'),
				_createTwoImageHoverTextButton(i('DownArrow2'), i('DownArrowHover'),
				'go-to-latest-button', model.loadLatest, disposes, 'Latest')
			].forEach(e=>{
				messagesElement.appendChild(e);
			});
		}
		else{
			[
				_createImageHoverTextButton(i('UpArrow2'), i('UpArrowHover'),
					'new-messages-button', model.loadLatest, disposes, 'New'),
				_createImageHoverTextButton(i('UpArrow2'), i('UpArrowHover'),
					'go-to-latest-button', model.loadLatest, disposes, 'Latest')
			].forEach(e=>messagesElement.insertBefore(e, messagesElement.childNodes[0]));
		}
		buildNewLatestHandling({self:this, model});
		model.addEventListener('editMessage', this._handleEditMessage);
		const maxHeightForImages = document.body.offsetHeight / 2;
		let width = maxHeightForImages, minWidths = [];
		for(var j=0; j<6; j++){
			minWidths.push(width);
			width+=maxHeightForImages;
		}
		this._widthCssUpdater = new WidthCssUpdater({
			element:this._element, disposes, minWidths});
		disposes.push(model.addEventListener('shown', ()=>{
			setTimeout(this._widthCssUpdater.update, 0);
		}));
		this.setActive = this._messages.setActive;
		this._element.appendChild(spinner1());
		PropertyBindingFactory.standard(this, model, 'loading', 
			(loading)=>_addElseRemoveClass(loading, 'loading', this._element));
		PropertyBindingFactory.standard(this, model, 'loadedSuccessfully', 
			(loadedSuccessfully)=>_addElseRemoveClass(loadedSuccessfully, 'loaded-successfully', this._element));
		setTimeout(this._widthCssUpdater.update, 0);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._model.removeEventListener('editMessage', this._handleEditMessage);
		this.myBindings?.dispose();
		this._messages.dispose();
		this._conversationInput.dispose();
	}
	_handleEditMessage({view, model}){
		const viewModel = this._model.messageEditor;
		if(!this._messageEditor)
			this._messageEditor = new MessageEditor({
				model:viewModel, highParent:this._element, scrollingParent:this._messages.entriesElement});
		viewModel.edit({view, model});
	}
}