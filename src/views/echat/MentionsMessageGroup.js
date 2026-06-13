import E from '../../ui_core/E';
import i from '../../ui_core/i';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MessageGroupWithIgnore from './MessageGroupWithIgnore';
import './MentionsMessageGroup.css';
export default class MentionsMessageGroup extends MessageGroupWithIgnore{
	constructor({model, callbackChanged, createMessage}){
		super({model, callbackChanged, createMessage});
		this._element.classList.add('mentions-message-group');
	}
}