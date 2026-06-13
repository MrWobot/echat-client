import './BottomControls.css';
import _createImageButton from '../ui_core/_createImageButton';
import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import SnippetAction from '../enums/SnippetAction';
import iconAdd from '../icons/Add.png';
import iconEndAction from '../icons/EndAction.png';
export default class BottomControls{
	constructor({snippetsViewModel}){
		this._disposes =[];
		if(!snippetsViewModel)throw new Error('No snippetsViewModel');
		this._model = snippetsViewModel;
		this._handleAdd= this._handleAdd.bind(this);
		this._handleEndAction= this._handleEndAction.bind(this);
		this._handleCurrentSnippetActionObjectChanged= this._handleCurrentSnippetActionObjectChanged.bind(this);
		this._currentSnippetActionCssClass = null;
		this._element = E.div('bottom-controls');
		this._buttonAdd = _createImageButton(iconAdd, 'button-add', this._handleAdd, this._disposes);
		this._buttonEndAction = _createImageButton(iconEndAction, 'button-end-action', this._handleEndAction, this._disposes);
		this._fillerElement = E.div('filler');
		[this._fillerElement, this._buttonAdd, this._buttonEndAction].forEach(childElement=>this._element.appendChild(childElement));
		this._propertyBindingCurrentSnippetActionObject = PropertyBindingFactory.standard(this, snippetsViewModel, 'currentSnippetActionObject', this._handleCurrentSnippetActionObjectChanged);
	}
	get element(){
		return this._element;
	}
	_handleAdd(){
		this._model.addNew(7);
	}
	_handleEndAction(){
		this._model.endAction();
	}
	_handleCurrentSnippetActionObjectChanged(value){
		if(this._currentSnippetActionCssClass)
			this._element.classList.remove(this._currentSnippetActionCssClass);
		if(!value)return;
		this._currentSnippetActionCssClass = SnippetAction.getCssClass(value.snippetAction);
		this._element.classList.add(this._currentSnippetActionCssClass);
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
	}
}