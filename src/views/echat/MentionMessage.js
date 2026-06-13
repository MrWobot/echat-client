import E from '../../ui_core/E';
import i from '../../ui_core/i';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import MessageBasic from './MessageBasic';
import './MentionMessage.css';
export default function MentionMessage({model}){
	MessageBasic({self:this, model});
	const superDispose = this.dispose;
	const element = this.element;
	this.dispose=(()=>{
		element.removeEventListener('click', model.onClick);
		superDispose();
	}).bind(this);
	element.classList.add('mention-message');
	element.addEventListener('click', model.onClick);
	PropertyBindingFactory.standard(this, model, 'seen', (seen)=>_addElseRemoveClass(!seen, 'unseen', element));
}