import E from '../ui_core/E';
import _createElement from '../ui_core/_createElement';
import './RichTextEditor.scss';
/*
  Helper Functions
 */



export default class RichTextEditor {
    constructor() {
	this.init = this.init.bind(this);
    this.editText = this.editText.bind(this);
	this.insertAtCaret = this.insertAtCaret.bind(this);
	this._updateRange = this._updateRange.bind(this);
	  this._defParagraphSeparator = "p";
	  this._element = E.div('rich-text-editor');
      this._editorElement = _createElement("div", {
        className: "rich-editor",
        src: "about:blank",
        target: "_parent",
        title: "rich-text-editor"
      });
      this._element.appendChild(this._editorElement);
	  setTimeout(this.init, 0);
    }
	get element(){
		return this._element;
	}
	get contentElement(){
		return this._editorDocument;
	}
    init() {
		this._editorDocument = this._editorElement;
		const defParaSeparator = this._defParagraphSeparator;
		/*this._editorDocument.head.appendChild(_createElement('style'/*, {
			type: 'text/css'
		}, `body{ font-family:arial; font-size:14px;}a{cursor: pointer}`));*/
		this._editorDocument.contentEditable=true;
		document.execCommand(
			"defaultParagraphSeparator",
			false,
			this._defParagraphSeparator
		);

		this._editorDocument.addEventListener("input", () => {
			this.editText(
				"formatBlock",
				`<${this._defParagraphSeparator}>`
			);
			this._updateRange();
		});
    }

    // TODO: add url form
    editText(command, val = "") {
      const isChanged = document.execCommand(command, false, val);
      if (isChanged) {
      }
      this._editorDocument.focus();
    }
	
	insertAtCaret(element, replace) {
		if (!window.getSelection)return;
		//element.contentEditable=false;
		let range = this._updateRange();
		if(replace)
			range.deleteContents();
		// Range.createContextualFragment() would be useful here but is
		// non-standard and not supported in all browsers (IE9, for one)
		//var el = document.createElement("div");
		//el.innerHTML = html;
		/*var frag = document.createDocumentFragment(), node, lastNode;
		while ( (node = element.firstChild) ) {
			lastNode = frag.appendChild(node);
		}*/
		if(this._range){
			this._range.insertNode(element);
			return;
		}
		if(this._activeChildNode){
			this.contentElement.insertAfter(this._activeChildNode, element);
			return;
		}
		this.contentElement.appendChild(element);
	}
	_updateRange(){
		return;
		const selection = window.getSelection();
		if (!selection.getRangeAt||!selection.rangeCount)return null;
		const range = selection.getRangeAt(0);
		const nodeFromRange = range.startContainer.parentNode;
		let node = nodeFromRange;
		let previousNode = node;
		while(node){
			if(node===this._element) break;
			previousNode = node;
			node = node.parentNode;
		}
		if(!node/*no common ancestor*/)
			return null;
		if(nodeFromRange===this._element){
			this._range = range;
			this._activeChildNode = null;
		}
		else{
			this._range = null;
			this._activeChildNode = previousNode;
		}
	}
  }