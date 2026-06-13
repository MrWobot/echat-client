import E from '../../ui_core/E';
import i from '../../ui_core/i';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MessageBasic from './MessageBasic';
export default function ConversationSnapshotMessage({model}){
	MessageBasic({self:this, model});
	const superDispose = this.dispose;
	const element = this.element;
	this.dispose=(()=>{
		element.removeEventListener('click', model.onClick);
		superDispose();
	}).bind(this);
	element.classList.add('conversation-snapshot-message');
	element.addEventListener('click', model.onClick);
}