import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import ScrollBar from '../../components/ScrollBar';
import E from '../../ui_core/E';
import buildScrollHandling from './buildScrollHandling';
import buildMessageHandling from './buildMessageHandling';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import createNoEntries from '../../components/createNoEntries';
import './Messages.scss';
export default class Messages{
	constructor({model, latestAtBottomElseTop, createMessageGroup, createMessage}){
		if(!createMessageGroup)
			throw new Error();
		if(!createMessage)
			throw new Error();
		this._disposes = [];
		this._model = model;
		this.dispose= this.dispose.bind(this);
		this._element = E.div('messages');
		const entriesWrapperElement = E.div('entries-wrapper');
		const entriesElement = (this._entriesElement = E.div('entries'));
		entriesWrapperElement.appendChild(entriesElement);
		this._customScrollBar = new ScrollBar({
			horizontalElseVertical:false, 
			elementBeingScrolled:entriesElement,
			positionedRelative:false
		});
		this.updateScrollbar = this._customScrollBar.scrolledBySomethingOtherThanUser;
		this._disposes.push(model.addEventListener('updateScrollbar', this.updateScrollbar));
		entriesWrapperElement.appendChild(this._customScrollBar.element);
		this._element.appendChild(entriesWrapperElement);
		this._whenFinishedModifyingResizeScrollBar = new WhenFinishedModifying({
			delay:100, callback:()=>this._customScrollBar.resize(true/*fixProportion*/)
		});
		buildScrollHandling({self:this, element:entriesElement, latestAtBottomElseTop});
		buildMessageHandling({self:this, element:entriesElement, latestAtBottomElseTop, 
			createMessageGroup, createMessage, 
			callbackChanged:this._whenFinishedModifyingResizeScrollBar.trigger});
		this.setActive = this._customScrollBar.setActive;
		this._element.appendChild(createNoEntries({
			text:'Nothing yet...',
			me:this,
			propertyNameHasEntries:'hasMessages', 
			propertyNameLoadedSuccessfully:'loadedSuccessfully', 
			model
		}));
		PropertyBindingFactory.standard(this, model, 'hasMessages', (value)=>{
			_addElseRemoveClass(value, 'has-messages', this._element);
		});
	}
	get element(){
		return this._element;
	}
	get entriesElement(){
		return this._entriesElement;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
		this._model.removeEventListener('group', this._handleGroup);		
	}
} 