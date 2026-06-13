import E from '../../ui_core/E';
import './MessageGroupBase.scss';
export default class MessageGroupBase{
	constructor({model, callbackChanged, createMessage}){
		this._model = model;
		this._callbackChanged = callbackChanged;
		this._createMessage = createMessage;
		const {userProfileSummary }=  model;
		this._currentInnerElements = [];
		this.dispose = this.dispose.bind(this);
		this._handleAdd = this._handleAdd.bind(this);
		this._handleGoTo = this._handleGoTo.bind(this);
		this._element = E.div('message-group-base');
		this._disposes = [
			model.addEventListener('add', this._handleAdd),
			model.addEventListener('dispose', this.dispose),
			model.addEventListener('goTo', this._handleGoTo)
		];
		this._userProfileSummary = userProfileSummary;//TODO needs dispose everywhere?
	}
	get element(){
		return this._element;
	}
	dispose(){
		this.myBindings?.dispose();
		this._disposes.forEach(d=>d());
		[this._fromElement, this._avatarElement]
			.forEach(e=>
				e?.removeEventListener('click', this._model.clickedFrom));
		const parent = this._element.parentNode;
		if(parent)
			parent.removeChild(this._element);
	}
	_handleAdd({append, index, message}){
		if(!this._innerElement)return;
		const view = this._createMessage({model:message, callbackChanged:this._callbackChanged});
		if(append){
			this._bottomElement.appendChild(view.element);
		}
		else
		{
			this._bottomElement.insertBefore(view.element, this._bottomElement.childNodes[index]);
		}
		this._callbackChanged();
	}
	_handleGoTo(){
		this._element.scrollIntoView(true);
		this._element.classList.add('highlight');
		let onMouseDownAnywhere;
		onMouseDownAnywhere= ()=>{
			document.body.removeEventListener('mousedown', onMouseDownAnywhere);
			this._element.classList.remove('highlight');
		};
		document.body.addEventListener('mousedown', onMouseDownAnywhere);
	}
}