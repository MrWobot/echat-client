import isNullOrUndefined from '../core/isNullOrUndefined';
import eventEnable from '../core/eventEnable';
import E from '../ui_core/E';
import './DragDropZone.css';
export default class DragDropZone {
    constructor({model, methodDroppedFiles, methodNameDroppedFiles, text}) {
		eventEnable(this);
		this._handleDrop = this._handleDrop.bind(this);
		this._handleDragEnter = this._handleDragEnter.bind(this);
		this._handleDragOver = this._handleDragOver.bind(this);
		this._handleDragLeave = this._handleDragLeave.bind(this);
		this._element = E.div('drag-drop-zone');
		this._textElement = E.div('text');
		this._textElement.textContent = text;
		this._element.appendChild(this._textElement);
		if(methodDroppedFiles){
			this._methodDroppedFiles = methodDroppedFiles;
		}
		else{
			if(methodNameDroppedFiles)
				this._methodDroppedFiles = model[methodNameDroppedFiles];
		}
		this._element.addEventListener('drop', this._handleDrop);
		this._element.addEventListener('dragenter', this._handleDragEnter);
		this._element.addEventListener('dragleave', this._handleDragLeave);
		this._element.addEventListener('dragover', this._handleDragOver);
	}
	get element(){
		return this._element;
	}
	_handleDrop(event)
	{
		event.preventDefault();
		var files = event.dataTransfer.files;
		if(this._methodDroppedFiles)
		this._methodDroppedFiles(files);
		this.dispatchEvent({type:'droppedfiles', files});
	}
	_handleDragEnter(event){
		event.preventDefault();
		this._element.classList.add('is-dragging-over');
	}
	_handleDragOver(event){
		event.preventDefault();
	}
	_handleDragLeave(event){
		event.preventDefault();
		this._element.classList.remove('is-dragging-over');
	}
}