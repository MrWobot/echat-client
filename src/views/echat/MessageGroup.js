import E from '../../ui_core/E';
import DateTimeHelper from '../../core/DateTimeHelper';
import i from '../../ui_core/i';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _createAvatar from '../../components/_createAvatar';
import MessageGroupBase from './MessageGroupBase';
import './MessageGroup.scss';
export default class MessageGroup extends MessageGroupBase{
	constructor({model, callbackChanged, createMessage}){
		super({model, callbackChanged, createMessage});
		this._generateNormalContent= this._generateNormalContent.bind(this);
		this._element.classList.add('message-group');
	}
	_generateNormalContent(){
		const model = this._model;
		this._innerElement = E.div('inner');
		const avatarElement = _createAvatar(model.userProfileSummary, this._disposes);
		this._topElement = E.div('top');
		this._fromElement = E.span('from');
		this._sentAtElement = E.span('sent-at');
		this._bottomElement = E.div('bottom');
		
		this._element.appendChild(this._innerElement);
		this._innerElement.appendChild(avatarElement);
		this._innerElement.appendChild(this._topElement);
		this._topElement.appendChild(avatarElement);
		const topRightElement = E.div('top-right');
		this._topElement.appendChild(topRightElement);
		topRightElement.appendChild(this._fromElement);
		topRightElement.appendChild(this._sentAtElement);
		this._innerElement.appendChild(this._bottomElement);
		
		this._sentAtElement.textContent = DateTimeHelper.getPrependAndTime(model.sentAtOldest);
		
		[this._fromElement, avatarElement]
			.forEach(e=>
				e.addEventListener('click', this._model.clickedFrom));
		
		this._userProfileSummary.whenLoaded().then(()=>{
			const {username}=this._userProfileSummary;
			this._fromElement.textContent = username;
		}).catch(console.error);
		
		model.messages.forEach(m=>{
			const view = this._createMessage({model:m, callbackChanged:this._callbackChanged});
			this._bottomElement.appendChild(view.element);
		});
		model.setGetPosition(()=>{ const rect = getAbsoluteRectangle(this._fromElement); 
			return [rect.l, rect.t+rect.h];});
	}
}