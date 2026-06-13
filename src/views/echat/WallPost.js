import E from '../../ui_core/E';
import DateTimeHelper from '../../core/DateTimeHelper';
import i from '../../ui_core/i';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Comments from './Comments';
import MessageGroupBase from './MessageGroupBase';
import './WallPost.scss';
import _createAvatar from '../../components/_createAvatar';
import scrollToElementVertically from '../../ui_core/scrollToElementVertically';
export default class WallPost extends MessageGroupBase{
	constructor({model, callbackChanged, createMessage, scrollToElement}){
		super({model, callbackChanged, createMessage});
		const disposes = this._disposes;
		this._element.classList.add('wall-post');
		this._innerElement = E.div('inner');
		const headerElement = E.div('header');
		const footerElement = E.div('footer');
		const avatarElement = _createAvatar(this._userProfileSummary, disposes);
		const contentElement = E.div('content');
		const headerRightElement = E.div('header-right');
		const fromElement = E.span('from');
		const sentAtElement = E.span('sent-at');
		const buttonComment = _createImageHoverTextButton(
			i('Comment'), i('CommentHover'), 'button-comment', model.clickedComments, disposes, 'Comment');
		const buttonReact = _createImageHoverTextButton(
			i('Emoticon'), i('EmoticonHover'), 'button-react', model.clickedReact, disposes, 'React');
		
		this._element.appendChild(this._innerElement);
		this._innerElement.appendChild(headerElement);
		this._innerElement.appendChild(contentElement);
		this._innerElement.appendChild(footerElement);
		headerElement.appendChild(avatarElement);
		headerElement.appendChild(headerRightElement);
		headerRightElement.appendChild(fromElement);
		headerRightElement.appendChild(sentAtElement);
		sentAtElement.textContent = DateTimeHelper.getPrependAndTime(model.sentAtOldest);
		footerElement.appendChild(buttonComment);
		footerElement.appendChild(buttonReact);
		
		const elementsForClickToDisplayUserMenu = [fromElement, avatarElement];
		elementsForClickToDisplayUserMenu.forEach(e=>
				e.addEventListener('click', this._model.clickedFrom));
		this._disposes.push(()=>elementsForClickToDisplayUserMenu.forEach(e=>
				e.removeEventListener('click', this._model.clickedFrom)));
		
		this._userProfileSummary.whenLoaded().then(()=>{
			const {username, mainPicture}=this._userProfileSummary;
			fromElement.textContent = username;
		}).catch(console.error);
		
		model.messages.forEach(m=>{
			const view = createMessage({model:m, callbackChanged:this._callbackChanged});
			contentElement.appendChild(view.element);
		});
		model.setGetPosition(()=>{ const rect = getAbsoluteRectangle(fromElement); 
			return [rect.l, rect.t+rect.h];});
		PropertyBindingFactory.standard(this, model, 'comments', (commentsModel)=>{
			if(!commentsModel)return;
			this._comments = new Comments({model:commentsModel});
			this._innerElement.appendChild(this._comments.element);			
		});
		disposes.push(model.addEventListener('scrollToInput', ()=>{
			scrollToElement(this._comments.conversationInputElement);
			this._comments.focusInput();
		}));
	}
}