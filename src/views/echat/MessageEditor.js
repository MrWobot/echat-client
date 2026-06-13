import E from '../../ui_core/E';
import ConversationInput from './ConversationInput';
import scrollToElementVertically from '../../ui_core/scrollToElementVertically';
import Alignment from '../../enums/Alignment';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Blocker from '../../tippler_ui/Blocker';
import spinner1 from '../../components/spinners/spinner1';
import './MessageEditor.css';
export default class MessageEditor{
	constructor({model, highParent, scrollingParent}){
		this._highParent = highParent;
		this._scrollingParent = scrollingParent;
		this._model = model;
		this._hide = this._hide.bind(this);
		this._newEdit = this._newEdit.bind(this);
		this._busyChanged = this._busyChanged.bind(this);
		this._element = E.div('message-editor');
		this._conversationInput = new ConversationInput({model, useButtonBar:true, 
			doneCancelButtons:true, hasReplyField:false, editor:true, contextElement:this._element});
		this._element.appendChild(this._conversationInput.element);
		this._conversationInput.addEventListener('pressedEscape', model.pressedEscape);
		model.addEventListener('hide', this._hide);
		model.addEventListener('newEdit', this._newEdit);
		PropertyBindingFactory.standard(this, model, 'busy', this._busyChanged);
		this._blocker = new Blocker({model, propertyNameBlocking:'busy'});
		this._conversationInput.element.appendChild(this._blocker.element);
		this._element.appendChild(spinner1());
	}
	_hide(){
		this._highParent?.classList.remove('message-editor-visible');
		const viewElement = this._currentView.element;
		viewElement.classList.remove('being-edited');
		this._currentModel.removeEventListener('dispose', this._hide);
		if(viewElement&&this._element.parentNode===viewElement){
			viewElement.removeChild(this._element);
		}
		this._conversationInput.reset();
	}
	_newEdit({view, model}){
		this._highParent?.classList.add('message-editor-visible');
		if(this._currentView){
			this._currentView.element.classList.remove('being-edited');
		}
		this._currentView = view;
		this._currentModel = model;
		model.addEventListener('dispose', this._hide);
		const viewElement = view.element;
		viewElement.classList.add('being-edited');
		const lastChild = viewElement.childNodes[viewElement.childNodes.length-1];
		if(lastChild) viewElement.insertBefore(this._element, lastChild);
		else viewElement.appendChild(this._element);
		this._conversationInput.setContent(model, true);
		setTimeout(()=>{
			scrollToElementVertically({
				scrollingElement:this._scrollingParent, 
				element:view.element,
				alignment:Alignment.Middle
			});
		}, 0);
	}
	/*
	edit({view, model}){
		if(this._endCurrentEdit){
			this._endCurrentEdit();
			this._endCurrentEdit = null;
		}
		view.element.textContent = null;
		view.appendChild(this._element);
	}
	_viewChanged(value){
		if(this._currentView){
			this._current
		}
	}*/
	_busyChanged(value){
		_addElseRemoveClass(value, 'busy', this._element);
	}
}