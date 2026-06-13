import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import Conversation from './Conversation';
import './PmConversation.css';
export default class PmConversation extends Conversation{
	constructor({model}){
		super({model});
		this._element.classList.add('pm-conversation');
		this.dispose = this.dispose.bind(this);
		this._visibleChanged = this._visibleChanged.bind(this);
		model.addEventListener('dispose', this.dispose);
		PropertyBindingFactory.standard(this, model, 'visible', this._visibleChanged);
	}
	dispose(){
		super.dispose();
		const parentNode = this._element.parentNode;
		if(!isNullOrUndefined(parentNode))
			parentNode.removeChild(this._element);
	}
	_visibleChanged(value){
		_addElseRemoveClass(value, 'visible', this._element);
	}
}