import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import E from '../ui_core/E';
import isNullOrUndefined from '../core/isNullOrUndefined';
import FileSizeHelper from '../file_system/FileSizeHelper';
import StringHelper from '../helpers/StringHelper';
import './FileInfo.css';
export default class FileInfo{
	constructor({model, propertyName, value}){
		this.dispose = this.dispose.bind(this);
		this._fileInfoChanged = this._fileInfoChanged.bind(this);
		this._element = E.div('file-info');
		this._nameElement = E.div('name');
		this._extensionElement = E.div('extension');
		this._sizeElement = E.div('size');
		this._element.appendChild(this._nameElement);
		this._element.appendChild(this._extensionElement);
		this._element.appendChild(this._sizeElement);
		if(propertyName)
			PropertyBindingFactory.standard(this, model, propertyName, this._fileInfoChanged);
		else
			this._fileInfoChanged(value);
	}
	get element(){
		return this._element;
	}
	_fileInfoChanged(value){
		if(isNullOrUndefined(value)){
			this._nameElement.textContent='';
			this._extensionElement.textContent='';
			this._sizeElement.textContent='';
			this._element.classList.remove('has-name');
			this._element.classList.remove('has-size');
			return;
		}
		const hasName = !isNullOrUndefined(value.name);
		const hasSize = !isNullOrUndefined(value.size);
		if(hasName){
			const nameAndExtension = StringHelper.splitOnLast(value.name, '.');
			let extension = nameAndExtension[1];
			if(isNullOrUndefined(extension))
				extension = ''
			this._nameElement.textContent = nameAndExtension[0];
			this._extensionElement.textContent = `.${extension}`;
		}
		else{
			this._nameElement.textContent = '';
			this._extensionElement.textContent = '';
		}
		this._sizeElement.textContent = hasSize?`(${FileSizeHelper.getString(value.size, 3)})`:'';
		if(hasName)
			this._element.classList.add('has-name');
		else
			this._element.classList.remove('has-name');
		if(hasSize)
			this._element.classList.add('has-size');
		else
			this._element.classList.remove('has-size');
	}
	dispose(){
		this.myBindings?.dispose();
	}
}