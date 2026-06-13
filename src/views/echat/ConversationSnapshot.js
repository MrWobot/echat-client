import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import DateTimeHelper from '../../core/DateTimeHelper';
import './Content.css';
import RichTextParser from '../../ui_core/RichTextParser';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import MessageGroupWithIgnore from './MessageGroupWithIgnore';
import './ConversationSnapshot.scss';
export default class ConversationSnapshot extends MessageGroupWithIgnore{
	constructor({model, callbackChanged, createMessage}){
		console.log('NEW CONVERSATION SNAPSHOT VIEW');
		console.log(model);
		super({model, callbackChanged, createMessage});
		this._element.classList.add('conversation-snapshot');
		this._element.addEventListener('click', model.clicked);
		PropertyBindingFactory.standard(this, model, 'seen', (seen)=>{
			_addElseRemoveClass(!seen, 'unseen', this._element);
		});
		
		this._propertyBindingIsIgnored = PropertyBindingFactory.standard(
			this, model, 'isIgnored', (value)=>{
				console.log('isIgnored conversation snapshot changed in view');
				console.log(value);
		}, true);
	}
}