import _createImageButton from '../../ui_core/_createImageButton';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import Messages from './Messages';
import Mention from './Mention';
import MentionsMessageGroup from './MentionsMessageGroup';
import MentionMessage from './MentionMessage';
import i from '../../ui_core/i';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import buildNewLatestHandling from './buildNewLatestHandling';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import './Mentions.css';
import './NewLatestButtons.scss';
export default class Mentions extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className:'mentions',
			title:'Mentions',
			hideOnClickedOff:true,
			propertyNameVisible:'visible',
			hasBlocker:true
		});
		this.dispose= this.dispose.bind(this);
		this._messages = new Messages({model, 
			createMessageGroup:(params)=>new MentionsMessageGroup(params), 
			createMessage:(params)=>new MentionMessage(params)
		});
		const disposes = this._disposes;
		const messagesElement = this._messages.element;
		[
			_createImageHoverTextButton(i('UpArrow2'), i('UpArrowHover'),
			'new-messages-button', model.loadLatest, disposes, 'new mentions'),
			_createImageHoverTextButton(i('UpArrow2'), i('UpArrowHover'),
			'go-to-latest-button', model.loadLatest, disposes, 'latest mentions')
		]
		.forEach(e=>messagesElement.insertBefore(e, messagesElement.childNodes[0]));
		this._innerElement.appendChild(this._messages.element);
		buildNewLatestHandling({self:this, model});
		PropertyBindingFactory.standard(this, model, 'loading', 
			(loading)=>{
				console.log('LOADING CHANGED: '+loading);
				_addElseRemoveClass(loading, 'loading', this._element);
			});
		PropertyBindingFactory.standard(this, model, 'loadedSuccessfully', 
			(loadedSuccessfully)=>_addElseRemoveClass(loadedSuccessfully, 'loaded-successfully', this._element));
	}
	get element(){
		return this._element;
	}
	dispose(){
		super.dispose();
		this._disposes?.forEach(d=>d());
	}
}